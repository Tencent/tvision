import {
  get,
  isNum,
  cloneArray,
  quicklyForEach,
  getIndexRangeFromPercent,
  isString,
  checkPoint,
  equal,
  convertToNum,
  isFun,
  simpleFilter,
  getByPath,
} from '../utils/commonUtil';
import { calculateRectLeftTopPosition, ellipsisText, getWrapTextInfo } from '../utils/drawUtil';
import { FontProperty } from '../utils/FontProperty';
import RotateTextRender from '../render/rotateTextRender';
import TableRender from '../render/TableRender';
import TRRenderItem from '../render/trRenderItem';
import WrapperRotateRenderForBasicRender from '../render/wrapperRotateTextRenderForBasicRender';
import { createEmptyPaddings, calculateRenderForCategoryTest, applyShowMinMaxLabelToRenders } from './AxisUtils';
import { pointMultiplyMatrix, createWorldMatrix } from '../utils/matrixUtil';
import AbstractAxis from './AbstractAxis';
import { distance } from '../utils/vectorUtil';
import MultiRotateTextRender, { filterMultiRotateTextRenderProps, normalUserParam } from '../render/multiRotateTextRender';

export default class HorizontalCategoryAxis extends AbstractAxis {
  public startPercent;
  public endPercent;
  private textPadding = { paddingLeft: 5, paddingRight: 5, paddingTop: 0, paddingBottom: 0 };
  public setStartPercent = (startPercent: number) => {
    let start = startPercent;
    if (start < 0) {
      start = 0;
    }
    if (start > 1) {
      start = 1;
    }
    this.startPercent = start;
  };
  public setEndPercent = (endPercent: number) => {
    let end = endPercent;
    if (end > 1) {
      end = 1;
    }
    if (end < 0) {
      end = 0;
    }
    this.endPercent = end;
  };
  /**
   * 计算刻度线
   * @param direction
   */
  public calculateTickLines(direction: number) {
    const stickLines: Array<Array<{ x: number; y: number }>> = [];
    const yOffset = this.getStickLength() * direction;
    quicklyForEach(this.axisPoints, (point) => {
      stickLines.push([
        { x: point.x, y: point.y },
        { x: point.x, y: point.y + yOffset },
      ]);
    });
    this.stickLines = stickLines as any;
  }

  public buildMatrix(stickCount, validateLength, boundaryGapWidth = 0) {
    const sourceRect = {
      x: 0,
      y: 0,
      width: stickCount - 1,
      height: 0,
    };
    const origin = this.getOrigin();
    let targetRect = {
      x: origin.x + boundaryGapWidth / 2,
      y: origin.y,
      width: validateLength,
      height: 0,
    };
    if (stickCount === 1) {
      targetRect = {
        x: origin.x + boundaryGapWidth / 2 + validateLength / 2,
        y: origin.y,
        width: validateLength / 2,
        height: 0,
      };
    }

    return createWorldMatrix(sourceRect, targetRect, true);
  }
  /**
 * 判断是否是垂直轴
 * @returns
 */
  public isVerticalAxis = () => false;
  /**
 * 判断是否value轴
 * @returns
 */
  public isValueAxis = () => false;

  /**
 * 计算位置
 */
  public calculate() {
    const axisLength = this.getAxisLength();
    // 刻度是否朝内
    const inside = get(this.axisParam, 'axisLabel.inside', false);
    // 旋转角度，转成弧度
    let rotate = get(this.axisParam, 'axisLabel.rotate', 0);
    rotate = isNum(rotate) ? (-rotate * Math.PI) / 180 : 0;
    const directions = this.getDirections(this.getCenter(), this.getStart(), inside);
    const textProp = new FontProperty();
    textProp.setMap(get(this.axisParam, 'axisLabel'));
    const font = textProp.toString();

    // let angle = this.getFromAxisParam('axisLabel.rotate', 0);
    const axisData = this.getFromAxisParam('data', []);
    const formatter = this.getFromAxisParam('axisLabel.formatter');
    const isBoundaryGap = this.getFromAxisParam('boundaryGap');
    let descriptions = this.getFromAxisParam('description', []);
    const color = get(this.axisParam, 'axisLabel.color', '#000');
    const interval = get(this.axisParam, 'interval');
    const priorityFilter = get(this.axisParam, 'axisLabel.priorityFilter');
    const showEndLabel = get(this.axisParam, 'axisLabel.showMaxLabel');
    const labelInterval = get(this.axisParam, 'axisLabel.interval');
    const customLabelWidth = get(this.axisParam, 'axisLabel.width');
    const labelOverflow = get(this.axisParam, 'axisLabel.overflow', 'break');
    const textAlign = getByPath(this.axisParam, ['axisLabel', 'align'], undefined);
    const size = axisData.length;
    // let startIndex = Math.round((size - 1) * this.startPercent);
    // let endIndex = Math.round((size - 1) * this.endPercent);
    const { startIndex, endIndex } = getIndexRangeFromPercent(size, this.startPercent, this.endPercent);
    let newSize = 0;
    // 这里需要优化
    let axisLabels = cloneArray(axisData);
    const excludeIndex =  endIndex + 1;
    if (axisLabels.length > 0) {
      axisLabels = axisLabels.slice(startIndex, excludeIndex);
    }
    if (descriptions.length > 0) {
      descriptions = descriptions.slice(startIndex, excludeIndex);
    }
    let priorityIndexArray = [];
    if (isFun(priorityFilter)) {
      priorityIndexArray =  simpleFilter(axisLabels, (item, index) => {
        if (priorityFilter(item)) {
          return index;
        }
      });
    }
    const intervalInfo = priorityIndexArray.length > 0  ? this.buildIntervalInfo(priorityIndexArray) : undefined;
    newSize = axisLabels.length;

    const customBuild = (unUse, index) => {
      const text = isFun(formatter) ? formatter(axisLabels[index], startIndex + index) : axisLabels[index];
      const description = descriptions[index];
      const tableRender = new TableRender();

      if (!equal(text, null)) {
        let textRender;
        if (text instanceof Array) {
          const textPropsArrays = filterMultiRotateTextRenderProps(normalUserParam(text));
          textRender = new MultiRotateTextRender(textPropsArrays as any);
          textRender.setAngle(rotate);
        } else {
          textRender = new RotateTextRender(text);
          textRender.setColor(color);
          textRender.setFont(font);
          textRender.setAngle(rotate);
          textRender.setPaddings(this.textPadding);

          // XXX 之前的实现似乎没有考虑data是对象的情况
          let labelMaxWidth = customLabelWidth;
          // customLabelWidth没有设置，labelInterval是明确的情况，计算宽度
          if (!labelMaxWidth && typeof labelInterval === 'number' && axisData.length) {
            if (labelInterval === 0) {
              labelMaxWidth = axisLength / axisData.length;
            } else {
              // eslint-disable-next-line max-len
              labelMaxWidth = axisLength / axisData.reduce((count, _item, i) => count + Number(i % (labelInterval + 1) === 0), 0);
            }
          }
          labelMaxWidth = Math.floor(labelMaxWidth);
          if (typeof labelMaxWidth === 'number' && labelMaxWidth > 0) {
            const innerWidth = labelMaxWidth - this.textPadding.paddingLeft - this.textPadding.paddingRight;
            if (innerWidth > 0) {
              labelMaxWidth = innerWidth;
            }
            if (labelOverflow === 'truncate') {
              textRender.setText(ellipsisText(text, font, labelMaxWidth));
            } else {
              const warpTextInfo = getWrapTextInfo(text, font, labelMaxWidth, labelOverflow === 'breakAll');
              if (warpTextInfo.lines.length) {
                // eslint-disable-next-line max-len
                const textPropsArrays = warpTextInfo.lines.map(lineStr => [{ text: lineStr, color, textStyle: { ...textProp } }]);
                textRender = new MultiRotateTextRender(textPropsArrays);
                // MultiRotateTextRender 添加absWidth属性
                // textRender.setAbsWidth(labelMaxWidth);
                textRender.setPaddingByMap(this.textPadding);
                textRender.setAngle(rotate);
                textRender.setTextAlign(textAlign);
              }
            }
          }
        }
        const trRender = new TRRenderItem();
        const textWrapperRender = new WrapperRotateRenderForBasicRender(textRender);
        trRender.add(textWrapperRender);
        tableRender.add(trRender);
      }
      if (description) {
        const descriptionRender = new RotateTextRender(description);
        descriptionRender.setAngle(rotate);
        descriptionRender.setPaddings(this.textPadding);
        const trRender = new TRRenderItem();
        const descriptionWrapperRender = new WrapperRotateRenderForBasicRender(descriptionRender);
        trRender.add(descriptionWrapperRender);
        tableRender.add(trRender);
      }
      const size = tableRender.getRect();
      tableRender.setWidth(size.width);
      tableRender.setPosition(0, 0);
      tableRender.calculateLayout();
      return tableRender;
    };


    let boundaryWidth = 0;
    if (isBoundaryGap) {
      boundaryWidth = 0.1 * axisLength;
      if (newSize > 1) {
        boundaryWidth =  axisLength / newSize;
      }
    }
    const validLength = axisLength - boundaryWidth;
    const matrix = this.buildMatrix(newSize, validLength, boundaryWidth);
    const obj = calculateRenderForCategoryTest({
      array: axisLabels,
      build: customBuild,
      matrix,
      isVertical: false,
      priorityInfo: {
        interval: convertToNum(intervalInfo?.mod),
        startIndex: convertToNum(intervalInfo?.startIndex),
      },
      interval,
      canvasRect: this.canvasRect,
      showEndLabel,
    });

    this.tableRenders = obj.renders;
    this.setMatrix(matrix);
    const axisPoints: Array<any> = [];
    if (obj.indexArray.length === 1) {
      axisPoints.push(pointMultiplyMatrix({ x: 0, y: 0 }, matrix));
    } else {
      quicklyForEach(obj.indexArray, (i: number) => {
        axisPoints.push(pointMultiplyMatrix({ x: i, y: 0 }, matrix));
      });
    }
    let descriptionWidth = 0;
    if (axisPoints.length === 1) {
      descriptionWidth = this.getAxisLength();
    } else if (axisPoints.length > 1) {
      const w = distance(axisPoints[0], axisPoints[1]);
      if (isNum(w)) {
        descriptionWidth = w;
      }
    }

    this.descriptionRenders = [];
    quicklyForEach(descriptions, (desc) => {
      let description = desc;
      if (!isString(description) && isNum(description)) {
        description = `${description}`;
      }
      let descriptionRender;
      if (isString(description)) {
        description = ellipsisText(description, font, descriptionWidth);
        if (isString(description)) {
          descriptionRender = new RotateTextRender(description, font, 'rgba(178, 178, 178, 1)');
        }
      }
      this.descriptionRenders.push(descriptionRender);
    });

    this.axisPoints = axisPoints as any;
    let margin = get(this.axisParam, 'axisLabel.margin');
    margin = convertToNum(margin, 8);
    margin = directions.y * margin;
    for (let i = 0; i < this.axisPoints.length && i < this.tableRenders.length; i++) {
      const p = this.axisPoints[i];
      const tableRender = this.tableRenders[i];
      if (checkPoint(p) && tableRender instanceof TableRender) {
        const size = tableRender.getSize();
        const pos = calculateRectLeftTopPosition(size, p.x, p.y, 'middle', 'top');
        let offset = margin;
        if (margin < 0) {
          offset = offset - size.height;
        }
        tableRender.setPosition(pos.x, pos.y + offset);
        tableRender.calculateLayout();
      }
    }

    if (isNum(boundaryWidth)) {
      this.setBoundaryGapWidth(boundaryWidth);
      const paddings = createEmptyPaddings();
      const bWidth = boundaryWidth / 2;
      paddings.paddingRight = bWidth;
      paddings.paddingLeft = bWidth;
      this.setMatrixPaddings(paddings);
    }
    const start = this.getStart();
    const axsiDirection = this.getDirections(this.getCenter(), start, true);
    this.setEnd({ x: start.x + axsiDirection.x * this.getAxisLength(), y: start.y });
    this.calculateTickLines(directions.y);
    this.calculateSplitLines();
    // axisLabel.showMinLabel / showMaxLabel
    // 显式 false 时隐藏首/末端 label + 对应 axisTick（保留 splitLine / axisPoints / 数据点位置）
    applyShowMinMaxLabelToRenders(this.tableRenders, this.axisParam);
    this.tickRenders = this.tableRenders;
    this.calculateTitleRender();
  }
  /**
   * 计算分隔线
   */
  public calculateSplitLines() {
    const splitLineLength = this.getSplitLineLength();
    const directions = this.getDirections(this.getCenter(), this.getStart(), true);
    const yOffset = directions.y * splitLineLength;
    const splitLines: Array<Array<{ x: number; y: number }>> = [];
    quicklyForEach(this.axisPoints, (point) => {
      splitLines.push([
        { x: point.x, y: point.y },
        { x: point.x, y: point.y + yOffset },
      ]);
    });
    this.splitLines = splitLines as any;
  }
  // public drawSplitLines(ctx) {
  //   let colors = get(this.axisParam, 'splitLine.lineStyle.color', '#c0c0c0');
  //   if (!(colors instanceof Array)) {
  //     colors = [colors];
  //   }
  //   const lineWidth = get(this.axisParam, 'splitLine.lineStyle.width', 1);
  //   const dash = get(this.axisParam, 'splitLine.lineStyle.type', 'solid') === 'dash' ? [2] : undefined;

  //   const colorSize = colors.length || 1;
  //   for (let i = 0; i < this.splitLines.length; i++) {
  //     const splitLine = this.splitLines[i];
  //     const color = colors[i % colorSize];
  //     drawLine(ctx, splitLine[0], splitLine[1], color, lineWidth, dash);
  //   }
  // }


  /**
   * 绘制文本
   * @param ctx
   */
  public drawLabels(ctx) {
    if (this.tableRenders && get(this.axisParam, 'axisLabel.show') !== false) {
      for (let i = 0; i < this.axisPoints.length && i < this.tableRenders.length; i++) {
        const tablerRender = this.tableRenders[i];
        // 支持 axisLabel.showMinLabel / showMaxLabel
        if (tablerRender?.isVisible && !tablerRender.isVisible()) continue;
        tablerRender.draw(ctx);
      }
    }
  }
  /**
 * 获取在轴上的投影
 * @param point
 * @returns
 */
  public getProjection(point: { x: number; y: number }) {
    return { x: point.x, y: this.start.y };
  }

  public getTargetValue = targetValue => this.getTargetValueFromCategoryAxis(targetValue);
}

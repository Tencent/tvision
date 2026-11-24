import {
  get,
  isNum,
  cloneArray,
  quicklyForEach,
  getIndexRangeFromPercent,
  equal,
  getByPath,
  simpleFilter,
  isFun,
  convertToNum,
} from '../utils/commonUtil';
import { calculateRectLeftTopPosition, ellipsisText, getWrapTextInfo } from '../utils/drawUtil';
import { FontProperty } from '../utils/FontProperty';
import RotateTextRender from '../render/rotateTextRender';
import TableRender from '../render/TableRender';
import TRRenderItem from '../render/trRenderItem';
import WrapperRotateRenderForBasicRender from '../render/wrapperRotateTextRenderForBasicRender';
import { createEmptyPaddings, calculateRenderForCategoryTest, applyShowMinMaxLabelToRenders } from './AxisUtils';
import {
  pointMultiplyMatrix,
  createAxisMatrix,
} from '../utils/matrixUtil';
import AbstractAxis from './AbstractAxis';
import Rect from '../interface/Rect';
import MultiRotateTextRender, { filterMultiRotateTextRenderProps, normalUserParam } from '../render/multiRotateTextRender';
/**
 * 竖直坐标轴
 */
export default class VerticalCategoryAxis extends AbstractAxis {
  public tableRenders: Array<TableRender> = [];

  /**
   * 起始比例
   */
  public startPercent;

  /**
   * 结束比例
   */
  public endPercent;
  /**
   * 是否为树枝轴
   */
  public isVerticalAxis = () => true;
  /**
   * 是否数值轴
   */
  public isValueAxis = () => false;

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
  public calculateTickLines(directionX) {
    const stickLines: Array<Array<{ x: number; y: number }>> = [];
    const xOffset = this.getStickLength() * directionX;
    quicklyForEach(this.axisPoints, (point) => {
      stickLines.push([
        { x: point.x, y: point.y },
        { x: point.x + xOffset, y: point.y },
      ]);
    });
    this.stickLines = stickLines as any;
  }

  public buildMatrix(stickCount, validateLength, boundaryWidth = 0) {
    const origin = this.getOrigin();
    const sourceRect = {
      x: 0,
      y: 0,
      width: 0,
      height: stickCount - 1,
    };
    // y轴朝向
    const isInverse = getByPath(this.axisParam, ['inverse'], false) === true;
    let newAxisZero;
    if (!isInverse) {
      newAxisZero = {
        x: origin.x,
        y: origin.y - boundaryWidth / 2,
      };
    } else {
      newAxisZero = {
        x: origin.x,
        y: origin.y - validateLength - boundaryWidth / 2,
      };
    }

    let targetRect: Rect = {
      ...newAxisZero,
      width: 0,
      height: validateLength,
    };
    if (stickCount === 1) {
      newAxisZero = {
        x: origin.x,
        y: origin.y - (boundaryWidth + validateLength) / 2,
      };
      targetRect = {
        x: origin.x,
        y: origin.y,
        width: 0,
        height: validateLength,
      };
    }

    const m = createAxisMatrix(sourceRect, targetRect, newAxisZero, !isInverse);
    return m;
  }

  public calculate() {
    const axisLength = this.getAxisLength();
    // 刻度是否朝内
    const inside = get(this.axisParam, 'axisLabel.inside', false);
    // 旋转角度，转成弧度
    let rotate = get(this.axisParam, 'axisLabel.rotate', 0);
    rotate = isNum(rotate) ? (-rotate * Math.PI) / 180 : 0;
    const directions = this.getDirections(this.getCenter(), this.getOrigin(), inside);

    const textProp = new FontProperty();
    textProp.setMap(get(this.axisParam, 'axisLabel'));
    const font = textProp.toString();

    const axisData = this.getFromAxisParam('data', []);
    let descriptions = this.getFromAxisParam('description', []);
    const formatter = this.getFromAxisParam('axisLabel.formatter');
    const isBoundaryGap = this.getFromAxisParam('boundaryGap');
    const priorityFilter = get(this.axisParam, 'axisLabel.priorityFilter');
    const color = get(this.axisParam, 'axisLabel.color', '#000');
    const customLabelWidth = get(this.axisParam, 'axisLabel.width');
    const labelOverflow = get(this.axisParam, 'axisLabel.overflow') || 'break';
    const textAlign = get(this.axisParam, 'axisLabel.align');
    const interval = get(this.axisParam, 'interval');
    const size = axisData.length;
    const { startIndex, endIndex } = getIndexRangeFromPercent(size, this.startPercent, this.endPercent);
    let newSize = 0;
    // 这里需要优化
    let axisLabels = cloneArray(axisData);
    if (axisLabels.length > 0) {
      axisLabels = axisLabels.slice(startIndex, endIndex + 1);
    }

    if (descriptions.length > 0) {
      descriptions = descriptions.slice(startIndex, endIndex + 1);
    }

    const priorityIndexArray = !isFun(priorityFilter) ? [] : simpleFilter(axisLabels, (item, index) => {
      if (priorityFilter(item)) {
        return index;
      }
    });
    const intervalInfo = priorityIndexArray.length > 0 ? this.buildIntervalInfo(priorityIndexArray) : undefined;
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
        } else {
          textRender = new RotateTextRender(text);
          textRender.setColor(color);
          textRender.setFont(font);

          const labelMaxWidth = customLabelWidth;
          if (typeof labelMaxWidth === 'number' && labelMaxWidth > 0) {
            if (labelOverflow === 'truncate') {
              textRender.setText(ellipsisText(text, font, labelMaxWidth));
            } else {
              const warpTextInfo = getWrapTextInfo(text, font, labelMaxWidth, labelOverflow === 'breakAll');
              if (warpTextInfo.lines.length) {
                // eslint-disable-next-line max-len
                const textPropsArrays = warpTextInfo.lines.map(lineStr => [{ text: lineStr, color, textStyle: { ...textProp } }]);
                textRender = new MultiRotateTextRender(textPropsArrays);
                // MultiRotateTextRender 添加absWidth属性
                textRender.setAbsWidth(labelMaxWidth);
                textRender.setAngle(rotate);
                textRender.setTextAlign(textAlign);
              }
            }
          }
        }
        textRender.setAngle(rotate);
        const trRender = new TRRenderItem();
        const textWrapperRender = new WrapperRotateRenderForBasicRender(textRender);
        trRender.add(textWrapperRender);
        tableRender.add(trRender);
      }
      if (description) {
        const descriptionRender = new RotateTextRender(description);
        descriptionRender.setAngle(rotate);
        descriptionRender.setFont(font);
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
      if (newSize >= 1) {
        boundaryWidth = axisLength / newSize;
      }
    }
    const validLength = axisLength - boundaryWidth;
    const matrix = this.buildMatrix(newSize, validLength, boundaryWidth);

    const obj = calculateRenderForCategoryTest({
      array: axisLabels,
      build: customBuild,
      matrix,
      isVertical: true,
      priorityInfo: {
        interval: convertToNum(intervalInfo?.mod),
        startIndex: convertToNum(intervalInfo?.startIndex),
      },
      interval,
      canvasRect: this.canvasRect,
    });

    this.tableRenders = obj.renders;
    this.setMatrix(matrix);
    const axisPoints: Array<any> = [];
    if (obj.indexArray.length === 1) {
      axisPoints.push(pointMultiplyMatrix({ x: 0, y: 0 }, matrix));
    } else {
      obj.indexArray.forEach((i) => {
        axisPoints.push(pointMultiplyMatrix({ x: 0, y: i }, matrix));
      });
    }
    this.axisPoints = axisPoints as any;
    let margin = get(this.axisParam, 'axisLabel.margin');
    if (isNum(margin)) {
      margin = parseFloat(margin);
    } else {
      margin = 8;
    }
    margin = directions.x * margin;
    for (let i = 0; i < this.axisPoints.length && this.tableRenders.length > i; i++) {
      const p = this.axisPoints[i];
      const tableRender = this.tableRenders[i];
      if (tableRender instanceof TableRender) {
        const rect = tableRender.getRect();
        const offset = margin;

        const pos = calculateRectLeftTopPosition(
          rect,
          p.x,
          p.y,
          directions.x < 0 ? 'right' : 'left',
          inside ? 'top' : 'middle',
        );
        tableRender.setPosition(pos.x + offset, pos.y);
        tableRender.calculateLayout();
      }
    }


    if (isNum(boundaryWidth)) {
      this.setBoundaryGapWidth(boundaryWidth);
      const paddings = createEmptyPaddings();
      const bWidth = boundaryWidth / 2;
      paddings.paddingBottom = bWidth;
      paddings.paddingTop = bWidth;
      this.setMatrixPaddings(paddings);
    }

    const start = this.getStart();

    const axisDirection = this.getDirections(this.getCenter(), start, true);
    this.setEnd({ x: start.x, y: start.y + axisDirection.y * this.getAxisLength() });
    this.calculateTickLines(directions.x);
    this.calculateSplitLines();
    // axisLabel.showMinLabel / showMaxLabel
    applyShowMinMaxLabelToRenders(this.tableRenders, this.axisParam);
    this.tickRenders = this.tableRenders;
    this.calculateTitleRender();
  }
  public calculateSplitLines() {
    const splitLineLength = this.getSplitLineLength();
    const directions = this.getDirections(this.getCenter(), this.getStart(), true);
    const xOffset = directions.x * splitLineLength;
    const splitLines: Array<Array<{ x: number; y: number }>> = [];
    quicklyForEach(this.axisPoints, (point) => {
      splitLines.push([
        { x: point.x, y: point.y },
        { x: point.x + xOffset, y: point.y },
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
   *  绘制label
   * @param ctx 画布
   */
  public drawLabels(ctx) {
    for (let i = 0; i < this.tableRenders.length; i++) {
      const tableRender = this.tableRenders[i];
      if (tableRender.isVisible()) {
        tableRender.draw(ctx);
      }
    }
  }

  public getProjection(point: { x: number; y: number }) {
    return { x: this.start.x, y: point.y };
  }

  public getTargetValue = targetValue => this.getTargetValueFromCategoryAxis(targetValue);
}

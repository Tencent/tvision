import { createWorldMatrix, pointMultiplyMatrix } from '../utils/matrixUtil';
import RotateTextRender from '../render/rotateTextRender';
import { get, isNum, quicklyForEach, getByPath, convertToNum } from '../utils/commonUtil';
import { FontProperty } from '../utils/FontProperty';
import Point from '../interface/point';
import AbstractAxis from './AbstractAxis';
import { ValueRange } from '../interface/ValueRange';
import { applyShowMinMaxLabelToRenders } from './AxisUtils';

export default class VerticalValueAxis extends AbstractAxis {
  // 取值范围
  public range: ValueRange;
  // 是否是value轴
  public isValueAxis = () => true;
  // 是否垂直轴
  public isVerticalAxis = () => true;
  // 设置取值范围
  public setValueRange(range: ValueRange) {
    this.range = range;
  }
  /**
   * 获取取值范围
   * @returns
   */
  public getValueRange() {
    return this.range;
  }
  /**
 * 获取最小值
 * @returns
 */
  public getMin() {
    const min = this.getFromAxisParam('min');
    if (isNum(min)) {
      return convertToNum(min);
    }
  }
  /**
 * 获取最大值
 * @returns
 */
  public getMax() {
    const max = this.getFromAxisParam('max');
    if (isNum(max)) {
      return convertToNum(max);
    }
  }
  /**
   * 计算位置
   */
  public calculate() {
    const formatter = this.getFromAxisParam('axisLabel.formatter');
    const origin = this.getOrigin();
    const splitNum = this.getFromAxisParam('splitNumber', undefined);
    // 刻度是否朝内
    const inside = getByPath(this.axisParam, ['axisLabel', 'inside'], false);
    const margin = getByPath(this.axisParam, ['axisLabel', 'margin'], 8);
    const labelMargin = isNum(margin) ? parseFloat(margin) : 8;
    const interval = this.getFromAxisParam('interval');
    const minInterval = this.getFromAxisParam('minInterval');
    // 旋转角度，转成弧度
    let angle = getByPath(this.axisParam, ['axisLabel', 'rotate'], 0);
    const color = getByPath(this.axisParam, ['axisLabel', 'color']);
    const isScale = getByPath(this.axisParam, 'scale');
    const min = getByPath(this.axisParam, ['min']);
    const max = getByPath(this.axisParam, ['max']);
    angle = isNum(angle) ? (-angle * Math.PI) / 180 : 0;
    const directions = this.getDirections(this.getCenter(), this.getStart(), inside);
    const textProp: FontProperty = new FontProperty();
    textProp.setMap(get(this.axisParam, 'axisLabel'));
    const font = textProp.toString();
    let scaleInfo;
    // const defaultData = this.getFromAxisParam('defaultData', []);
    const defaultData = getByPath(this.axisParam, ['defaultData'], []);
    const newRange = { ...(this.range || {}) };
    if (newRange.min === newRange.max && newRange.min === 0) {
      newRange.max = newRange.min + 1;
    }
    const isNeedDefaultData = () => (!newRange || !isNum(newRange.min) || !isNum(newRange.max))
      && defaultData instanceof Array
      && defaultData.length > 0;
    if (isNeedDefaultData()) {
      scaleInfo = this.calculateScaleInfoForDefaultData(this.getAxisLength(), font, angle, true);
    } else {
      scaleInfo = AbstractAxis.calculateValueAxisData({
        minVal: newRange.min,
        maxVal: newRange.max,
        splitNumber: splitNum,
        maxCount: splitNum || 5,
        axisLength: this.getAxisLength(),
        isHorizontal: false,
        formatter,
        font,
        angle,
        userMinParam: min,
        userMaxParam: max,
        highPercent: this.getHighPercent(),
        lowPercent: this.getLowPercent(),
        isScale: isScale === true,
        interval,
        minInterval,
      });
    }
    this.setScaleInfo(scaleInfo);
    const sourceRect = { x: 0, y: scaleInfo.minSupport, width: 0, height: scaleInfo.maxSupport - scaleInfo.minSupport };
    const targetRect = { x: origin.x, y: origin.y, width: 0, height: this.getAxisLength() };
    const matrix = createWorldMatrix(sourceRect, targetRect, true);
    this.setMatrix(matrix);
    const textRenders: Array<RotateTextRender> = scaleInfo.textRenders || [];
    let verticalAlign = 'middle';
    if (inside) {
      verticalAlign = 'top';
    }
    const importantIndexes =      scaleInfo.importantIndexes instanceof Array && scaleInfo.importantIndexes.length > 0
      ? scaleInfo.importantIndexes
      : [];
    const points: Array<Point> = [];
    const values = getByPath(scaleInfo, 'values', []);
    for (let i = 0; i < values.length; i++) {
      const textRender: RotateTextRender = textRenders[i];
      textRender.setColor(color);
      let value = values[i];
      if (value && !isNum(value)) {
        value = value.value;
      }
      if (!isNum(value)) {
        if (textRender) {
          textRender.setVisible(false);
        }
        continue;
      }
      const p = pointMultiplyMatrix({ x: this.getStart().x, y: value }, matrix);
      const pos = { x: this.getStart().x, y: p.y };
      const size = textRender.getSize();
      const xOffset = (size.width / 2 + labelMargin) * directions.x;
      textRender.setPosition(pos.x + xOffset, pos.y, 'middle', verticalAlign);
      const point = new Point(pos.x, pos.y);
      points.push(point);
    }
    if (inside && textRenders[0]) {
      textRenders[0].setVisible(false);
    }

    if (importantIndexes.length > 0) {
      this.hideLabelWhileCoverImportant(importantIndexes, textRenders);
    }
    const start = this.getStart();
    const axisDirection = this.getDirections(this.getCenter(), start, true);
    this.setEnd({ x: start.x, y: start.y + axisDirection.y * this.getAxisLength() });
    this.setLabelRenders(scaleInfo.textRenders);
    this.setLabels(scaleInfo.labels);
    this.setAxisPoints(points);
    this.calculateTickLines();
    this.calculateSplitLines();
    // axisLabel.showMinLabel / showMaxLabel
    applyShowMinMaxLabelToRenders(scaleInfo.textRenders, this.axisParam, scaleInfo.values);
    this.tickRenders = scaleInfo.textRenders;
    this.calculateTitleRender();
  }
  /**
   * 计算刻度
   */
  public calculateTickLines() {
    const stickLines: Array<Array<{ x: number; y: number }>> = [];
    const directions = this.getDirections(this.getCenter(), this.getStart(), this.isInside());
    const xOffset = directions.x * this.getStickLength();
    quicklyForEach(this.axisPoints, (point) => {
      stickLines.push([
        { x: point.x, y: point.y },
        { x: point.x + xOffset, y: point.y },
      ]);
    });
    this.stickLines = stickLines as any;
  }

  public calculateSplitLines() {
    const splitLineLength = this.getSplitLineLength();
    const splitLines: Array<any> = [];
    const directions = this.getDirections(this.getCenter(), this.getStart(), true);
    const xOffset = splitLineLength * directions.x;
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
   * 绘制文本
   * @param ctx
   */
  public drawLabels(ctx) {
    const color = getByPath(this.axisParam, ['axisLabel', 'color'], '#000');
    if (this.labelRenders && getByPath(this.axisParam, ['axisLabel', 'show']) !== false) {
      for (let i = 0; i < this.labelRenders.length; i++) {
        const textRender = this.labelRenders[i];
        const visible = textRender.isVisible();
        if (!visible) {
          continue;
        }
        const descriptionRender = this.descriptionRenders[i];
        if (descriptionRender) {
          descriptionRender.draw(ctx);
        }
        textRender.setColor(color);
        textRender.draw(ctx);
      }
    }
  }
  /**
 * 获取点在轴上的投影
 * @param point
 * @returns
 */
  public getProjection(point: { x: number; y: number }) {
    return { x: this.start.x, y: point.y };
  }

  public getTargetValue = targetValue => this.getTargetValueFromValueAxis(targetValue);
}

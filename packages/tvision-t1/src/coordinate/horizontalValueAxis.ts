import { createWorldMatrix, pointMultiplyMatrix } from '../utils/matrixUtil';
import RotateTextRender from '../render/rotateTextRender';
import { get, isNum, quicklyForEach, getByPath, convertToNum } from '../utils/commonUtil';
import { FontProperty } from '../utils/FontProperty';
import Point from '../interface/point';
import AbstractAxis from './AbstractAxis';
import { ValueRange } from '../interface/ValueRange';
import { applyShowMinMaxLabelToRenders } from './AxisUtils';

export default class HorizontalValueAxis extends AbstractAxis {
  public range: ValueRange;
  public setValueRange(range: ValueRange) {
    this.range = range;
  }
  public getValueRange() {
    return this.range;
  }

  public getMin() {
    const min = this.getFromAxisParam('min');
    if (isNum(min)) {
      return convertToNum(min);
    }
  }

  public getMax() {
    const max = this.getFromAxisParam('max');
    if (isNum(max)) {
      return convertToNum(max);
    }
  }

  public isValueAxis = () => true;

  public isVerticalAxis = () => false;

  public calculate() {
    const interval = this.getFromAxisParam('interval');
    const minInterval = this.getFromAxisParam('minInterval');
    const formatter = this.getFromAxisParam('axisLabel.formatter');
    // let origin = this.getOrigin();
    // 刻度是否朝内
    const inside = get(this.axisParam, 'axisLabel.inside', false);
    // 旋转角度，转成弧度
    let angle = get(this.axisParam, 'axisLabel.rotate', 0);
    const color = get(this.axisParam, 'axisLabel.color');
    const min = get(this.axisParam, 'min');
    const max = get(this.axisParam, 'max');
    const isScale = getByPath(this.axisParam, 'scale');
    const splitNum = this.getFromAxisParam('splitNumber', undefined);
    angle = isNum(angle) ? (-angle * Math.PI) / 180 : 0;
    const directions = this.getDirections(this.getCenter(), this.getStart(), inside);
    const textProp: FontProperty = new FontProperty();
    textProp.setMap(get(this.axisParam, 'axisLabel'));
    const font = textProp.toString();
    let scaleInfo;
    const defaultData = this.getFromAxisParam('defaultData', []);
    const newRange = { ...(this.range || {}) };
    if (newRange.min === newRange.max) {
      newRange.min = convertToNum(newRange.min, 0);
      newRange.max = 1 + newRange.min;
    }
    if (
      (!newRange || !isNum(newRange.min) || !isNum(newRange.max))
      && defaultData instanceof Array
      && defaultData.length > 0
    ) {
      scaleInfo = this.calculateScaleInfoForDefaultData(this.getAxisLength(), font, angle, false);
    } else {
      scaleInfo = AbstractAxis.calculateValueAxisData({
        minVal: newRange.min,
        maxVal: newRange.max,
        splitNumber: undefined,
        maxCount: splitNum || 5,
        axisLength: this.getAxisLength(),
        isHorizontal: true,
        formatter,
        font,
        angle,
        userMinParam: min,
        userMaxParam: max,
        highPercent: this.getHighPercent(),
        lowPercent: this.getLowPercent(),
        isScale,
        interval,
        minInterval,
      });
    }

    this.setScaleInfo(scaleInfo);
    // let sourceRect = {x: 0, y: 0, width: scaleInfo.textRenders.length - 1, height: 0}
    const sourceRect = { x: scaleInfo.minSupport, y: 0, width: scaleInfo.maxSupport - scaleInfo.minSupport, height: 0 };
    const targetRect = { x: this.getStart().x, y: this.getStart().y, width: this.getAxisLength(), height: 0 };
    const matrix = createWorldMatrix(sourceRect, targetRect, true);
    this.setMatrix(matrix);
    const textRenders = scaleInfo.textRenders || [];
    let verticalAlign = 'top';
    const yOffset = this.getStickLength() * directions.y;
    if (directions.y < 0) {
      verticalAlign = 'bottom';
    }

    const importantIndexes =      scaleInfo.importantIndexes instanceof Array && scaleInfo.importantIndexes.length > 0
      ? scaleInfo.importantIndexes
      : [];
    const points: Array<Point> = [];
    const values = getByPath(scaleInfo, 'values', []);

    quicklyForEach(textRenders, (tRender: RotateTextRender, i) => {
      const textRender: RotateTextRender = tRender;
      let value = values[i];
      if (value && !isNum(value)) {
        value = value.value;
      }
      if (!isNum(value)) {
        if (textRender) {
          textRender.setVisible(false);
        }
        return;
      }
      textRender.setColor(color);
      const pos = pointMultiplyMatrix({ x: value, y: 0 }, matrix);
      // 坐标轴label的布局，默认居中显示。
      const position = this.getFromAxisParam('axisLabel.position') || 'middle';
      if (position === 'left' && i === textRenders.length - 1) {
        textRender.setPosition(pos.x, pos.y + yOffset, 'right', verticalAlign);
      } else {
        textRender.setPosition(pos.x, pos.y + yOffset, position, verticalAlign);
      }
      const p = new Point(pos.x, pos.y);
      points.push(p);
    });

    if (importantIndexes.length > 0) {
      this.hideLabelWhileCoverImportant(importantIndexes, textRenders);
    }

    const start = this.getStart();
    const axsiDirection = this.getDirections(this.getCenter(), start, true);
    this.setEnd({ x: start.x + axsiDirection.x * this.getAxisLength(), y: start.y });
    this.setLabelRenders(scaleInfo.textRenders);
    this.setLabels(scaleInfo.labels);
    this.setAxisPoints(points);
    this.calculateTickLines(directions.y);
    this.calculateSplitLines();
    // axisLabel.showMinLabel / showMaxLabel
    applyShowMinMaxLabelToRenders(scaleInfo.textRenders, this.axisParam, scaleInfo.values);
    this.tickRenders = scaleInfo.textRenders;
    this.calculateTitleRender();
  }

  public calculateTickLines(directiony) {
    const stickLines: Array<Array<{ x: number; y: number }>> = [];
    const yOffset = this.getStickLength() * directiony;
    quicklyForEach(this.axisPoints, (point) => {
      stickLines.push([
        { x: point.x, y: point.y },
        { x: point.x, y: point.y + yOffset },
      ]);
    });
    this.stickLines = stickLines as any;
  }

  public calculateSplitLines() {
    const splitLineLength = this.getSplitLineLength();
    const splitLines: Array<any> = [];
    const directions = this.getDirections(this.getCenter(), this.getStart(), true);
    const yOffset = splitLineLength * directions.y;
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

  public drawLabels(ctx) {
    const color = get(this.axisParam, 'axisLabel.color', '#000');
    if (
      this.labelRenders
      && get(this.axisParam, 'axisLabel.show') !== false
      && get(this.axisParam, 'position') !== 'top'
    ) {
      for (let i = 0; i < this.labelRenders.length; i++) {
        const textRender = this.labelRenders[i];
        const descriptionRender = this.descriptionRenders[i];
        if (!textRender.isVisible()) {
          continue;
        }
        if (descriptionRender) {
          descriptionRender.draw(ctx);
        }
        textRender.setColor(color);
        textRender.draw(ctx);
      }
    }
  }
  public getProjection(point: { x: number; y: number }) {
    return { x: point.x, y: this.start.y };
  }

  public getTargetValue = targetValue => this.getTargetValueFromValueAxis(targetValue);
}

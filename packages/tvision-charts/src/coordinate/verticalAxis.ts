import AbstractAxis from './AbstractAxis';
import { pointMultiplyMatrix } from '../utils/matrixUtil';
import { get, getByPath, isNum, quicklyForEach } from '../utils/commonUtil';
import { drawLine, validateRect, isIntersect } from '../utils/drawUtil';

export default class VerticalAxis extends AbstractAxis {
  /**
   * 计算位置
   * @param xAxisLength
   */
  public calculate(xAxisLength) {
    const origin = this.getOrigin();
    const offset = this.getOffset();
    const length = this.getAxisLength();
    // 横向平移y轴
    const originAfterTranslate = { x: origin.x + offset, y: origin.y };
    const start = pointMultiplyMatrix(originAfterTranslate, this.matrix);
    const end = pointMultiplyMatrix({ x: originAfterTranslate.x, y: originAfterTranslate.y + length }, this.matrix);
    // 设置y轴起点
    this.setStart(start);
    // 设置x轴起点
    this.setEnd(end);

    let validLength = this.getAxisLength();
    let boundaryGap = 0;
    if (this.isBoundaryGap()) {
      boundaryGap = length / this.stickCount / 2;
      validLength = validLength - boundaryGap * 2;
    }
    const span = validLength / (this.stickCount - 1);
    // 刻度线是否向内
    const inside = this.isInside();
    const directions = this.getDirections(this.getCenter(), this.getStart(), inside);
    this.calculateTickLines(originAfterTranslate, span, directions.x);
    this.calculateSplitLines(xAxisLength, origin, span);

    const yLabelColor = get(this.axisParam, 'axisLabel.color', '#000');
    let rotate = get(this.axisParam, 'axisLabel.rotate', 0);
    // 转成弧度
    rotate = isNum(rotate) ? (-rotate * Math.PI) / 180 : 0;
    const importantArray: Array<number> = [];
    if (this.labelRenders) {
      for (let i = 0; i < this.axisPoints.length && i < this.labelRenders.length; i++) {
        const valueObject = get(this.scaleInfo.valueObjectArray, `${i}`, {});
        if (valueObject.important) {
          importantArray.push(i);
        }
        const p: any = this.axisPoints[i];
        // y轴文本
        const labelRender = this.labelRenders[i];
        labelRender.setAngle(rotate);
        // 计算label占用矩形的大小，包含旋转后的计算
        labelRender.calculateSize();
        labelRender.setColor(yLabelColor);
        let margin = get(this.axisParam.axisLabel, 'margin');
        if (isNum(margin)) {
          margin = parseFloat(margin);
        } else {
          margin = 8;
        }
        const inside = this.isInside();
        if (inside) {
          // y 轴隐藏第一个label
          if (i === 0) {
            labelRender.setVisible(false);
          }
        }
        // 对齐方式
        let verticalAlignment = 'middle';
        let horizontalAlignment = 'right';
        if (inside) {
          verticalAlignment = 'top';
        }
        if (directions.x > 0) {
          horizontalAlignment = 'left';
        }
        // directions.x * margin - labelRender._size.width
        labelRender.setPosition(p.x + directions.x * margin, p.y, horizontalAlignment, verticalAlignment);
      }
      importantArray.forEach((index) => {
        const importantLabelRender = this.labelRenders[index];
        if (importantLabelRender) {
          const importRect = importantLabelRender.getRect();
          if (validateRect(importRect)) {
            for (let i = 0; i < this.axisPoints.length && i < this.labelRenders.length; i++) {
              if (importantArray.indexOf(i) < 0) {
                const targetRender = this.labelRenders[i];
                if (targetRender) {
                  const targetRect = targetRender.getRect();
                  if (validateRect(targetRect) && isIntersect(importRect, targetRect)) {
                    targetRender.setVisible(false);
                  }
                }
              }
            }
          }
        }
      });
    }
  }

  public calculateTickLines(originAfterTranslate, span, directionX) {
    // 计算y轴刻度线
    const stickLines: any = [];
    const axisPoints: any = [];
    const stickLength = this.getStickLength();
    const scaleInfo = this.getScaleInfo();

    const scale = this.getAxisLength() / (scaleInfo.maxSupport - scaleInfo.minSupport || 1);

    const valuesLength = get(scaleInfo.valueObjectArray, 'length', 0);

    if (valuesLength > 0) {
      quicklyForEach(scaleInfo.valueObjectArray, (obj) => {
        const { value } = obj;
        const y = originAfterTranslate.y + (value - scaleInfo.minSupport) * scale;
        const axisPoint = pointMultiplyMatrix({ x: originAfterTranslate.x, y }, this.matrix);
        stickLines.push([
          axisPoint,
          pointMultiplyMatrix({ x: originAfterTranslate.x + directionX * stickLength, y }, this.matrix),
        ]);
        axisPoints.push(axisPoint);
      });
    } else {
      for (let i = 0; i < this.stickCount; i++) {
        const y = originAfterTranslate.y + i * span;
        const axisPoint = pointMultiplyMatrix({ x: originAfterTranslate.x, y }, this.matrix);
        stickLines.push([
          axisPoint,
          pointMultiplyMatrix({ x: originAfterTranslate.x + directionX * stickLength, y }, this.matrix),
        ]);
        // 刻度线和y轴的交点
        axisPoints.push(axisPoint);
      }
    }

    this.stickLines = stickLines;
    this.axisPoints = axisPoints;
  }
  /**
 * 计算分隔线
 * @param length
 * @param origin
 * @param span
 */
  public calculateSplitLines(length, origin, span) {
    // 计算横向网格线
    const splitLines: any = [];
    const scaleInfo = this.getScaleInfo();
    const scale = this.getAxisLength() / (scaleInfo.maxSupport - scaleInfo.minSupport || 1);
    const directionX = this.getCenter().x - this.getStart().x;
    // 起始坐标
    let begin;
    // 结束坐标
    let end;
    if (directionX < 0) {
      begin = { x: origin.x + length, y: origin.y };
      end = { x: origin.x, y: origin.y };
    } else {
      begin = { x: origin.x, y: origin.y };
      end = { x: origin.x + length, y: origin.y };
    }
    const count = get(scaleInfo.valueObjectArray, 'length', 0);
    if (count > 0) {
      for (let i = 0; i < count; i++) {
        const value = get(scaleInfo.valueObjectArray[i], 'value');
        // let y = origin.y + boundaryGap + i * span;
        const y = origin.y + (value - scaleInfo.minSupport) * scale;
        splitLines.push([
          pointMultiplyMatrix({ x: begin.x, y }, this.matrix),
          pointMultiplyMatrix({ x: end.x, y }, this.matrix),
        ]);
      }
    } else {
      for (let i = 0; i < this.stickCount; i++) {
        const y = origin.y + i * span;
        splitLines.push([
          pointMultiplyMatrix({ x: begin.x, y }, this.matrix),
          pointMultiplyMatrix({ x: end.x, y }, this.matrix),
        ]);
      }
    }

    this.splitLines = splitLines;
  }
  /**
 * 绘制label
 * @param ctx
 */
  public drawLabels(ctx) {
    if (this.labelRenders) {
      // 获取文本颜色
      const color = get(this.axisParam, 'axisLabel.color', '#000');
      for (let i = 0; i < this.axisPoints.length && i < this.labelRenders.length; i++) {
        const labelRender = this.labelRenders[i];
        labelRender.setColor(color);
        labelRender.draw(ctx);
      }
    }
  }
  /**
 * 绘制分隔线
 * @param ctx
 */
  public drawSplitLines(ctx) {
    // 获取颜色
    let colors = get(this.axisParam, 'splitLine.lineStyle.color', '#c0c0c0');
    if (!(colors instanceof Array)) {
      colors = [colors];
    }
    // 获取分隔线线宽
    const lineWidth = getByPath(this.axisParam, ['splitLine', 'lineStyle', 'width'], 1);
    // 是否是虚线
    const dash = getByPath(this.axisParam, ['splitLine', 'lineStyle', 'type'], 'solid') === 'dash' ? [2] : undefined;
    const colorSize = colors.length || 1;
    for (let i = 0; i < this.splitLines.length; i++) {
      const splitLine = this.splitLines[i];
      const color = colors[i % colorSize];
      drawLine(ctx, splitLine[0], splitLine[1], color, lineWidth, dash);
    }
  }
  public getTargetValue = targetValue => this.getTargetValueFromValueAxis(targetValue);
}

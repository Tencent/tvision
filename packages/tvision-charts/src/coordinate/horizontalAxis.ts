import { pointMultiplyMatrix } from '../utils/matrixUtil';
import { equal, get, getByPath, isNum } from '../utils/commonUtil';
import { FontProperty } from '../utils/FontProperty';
import { calculateValueLabels } from './AxisUtils';
import { drawLine } from '../utils/drawUtil';
import TableRender from '../render/TableRender';
import TRRenderItem from '../render/trRenderItem';
import WrapperRotateRenderForBasicRender from '../render/wrapperRotateTextRenderForBasicRender';
import RotateTextRender from '../render/rotateTextRender';
import AbstractAxis from './AbstractAxis';

class HorizontalAxis extends AbstractAxis {
  public boundaryGapWidth = 0;
  public calculateSplitLine() {}
  public setBoundaryGapWidth(boundaryWidth) {
    this.boundaryGapWidth = boundaryWidth;
  }
  public getBoundaryGapWidth() {
    return this.boundaryGapWidth;
  }
  public calculateTickLines(originAfterTranslate, boundaryGap, span, directionY, isCenter = false) {
    // 计算刻度线
    const stickLength = this.getStickLength();
    const stickLines: any = [];
    const axisPoints: any = [];
    for (let i = 0; i < this.stickCount; i++) {
      let x = originAfterTranslate.x + boundaryGap + i * span;
      if (isCenter && this.stickCount === 1) {
        x = originAfterTranslate.x + boundaryGap + span;
      }
      // 刻度线和轴的交点
      const axisPoint = pointMultiplyMatrix({ x, y: originAfterTranslate.y }, this.matrix);
      stickLines.push([
        axisPoint,
        pointMultiplyMatrix({ x, y: originAfterTranslate.y - directionY * stickLength }, this.matrix),
      ]);
      axisPoints.push(axisPoint);
    }
    this.axisPoints = axisPoints;
    this.stickLines = stickLines;
  }

  public calculate(yAxisLength) {
    const offset = this.getOffset();
    const origin = this.getOrigin();
    // 平移后的原点
    const originAfterTranslate = { x: origin.x, y: origin.y + offset };
    // 将原点变换到coordinate的坐标系中
    const start = pointMultiplyMatrix(originAfterTranslate, this.matrix);
    const end = pointMultiplyMatrix(
      { x: originAfterTranslate.x + this.getAxisLength(), y: originAfterTranslate.y },
      this.matrix,
    );
    // 设置轴线的起点
    this.setStart(start);
    // 设置轴线的结束点
    this.setEnd(end);
    let validLength = this.getAxisLength();
    if (this.isBoundaryGap()) {
      // 计算有效长度
      validLength = validLength - this.boundaryGapWidth;
    }
    // 每隔刻度在canvas上的间隔

    let span = validLength / (this.stickCount - 1 || 2);
    if (this.labels && this.labels.length > 1) {
      // labels不一定能被labelRenders整除
      // 轴被均分成labels.length份,每个label间隔unit个像素
      const unit = validLength / (this.labels.length - 1);
      // 每个labelRRender间隔span个像素
      span = unit * this.interval;
    }
    // 刻度是否朝内
    const inside = get(this.axisParam, 'axisLabel.inside', false);
    // 旋转角度，转成弧度
    let rotate = getByPath(this.axisParam, ['axisLabel', 'rotate'], 0);
    rotate = isNum(rotate) ? (-rotate * Math.PI) / 180 : 0;
    const directions = this.getDirections(this.getCenter(), this.getStart(), inside);
    const textProp = new FontProperty();
    textProp.setMap(get(this.axisParam, 'axisLabel'));
    const font = textProp.toString();

    this.calculateTickLines(originAfterTranslate, this.boundaryGapWidth / 2, span, directions.y, true);
    this.calculateSplitLines(yAxisLength, origin, this.stickCount, span, 0);
    if (this.labels) {
      let margin = get(this.axisParam, 'axisLabel.margin');
      if (isNum(margin)) {
        margin = parseFloat(margin);
      } else {
        margin = 8;
      }
      for (let i = 0; i < this.axisPoints.length && i < this.labels.length; i++) {
        const p: any = this.axisPoints[i];
        const label = this.labels[i];
        if (!equal(label, null) && label !== '') {
          // x轴文本
          const textRender = this.labelRenders[i];
          textRender.setAngle(rotate);
          textRender.setFont(font);
          textRender.calculateSize();

          const descriptionRender: RotateTextRender = get(this.descriptionRenders, `${i}`);
          const tableRender = new TableRender();
          const labelTrRender = new TRRenderItem();
          labelTrRender.add(new WrapperRotateRenderForBasicRender(textRender));
          tableRender.add(labelTrRender);
          if (descriptionRender?.isVisible?.()) {
            descriptionRender.setAngle(rotate);
            descriptionRender.setFont(font);
            descriptionRender.calculateSize();
            const descriptionTrRender = new TRRenderItem();
            descriptionTrRender.add(new WrapperRotateRenderForBasicRender(descriptionRender));
            tableRender.add(descriptionTrRender);
          }
          tableRender.setPosition(0, 0);
          const size = tableRender.getRect();
          tableRender.setPosition(p.x - size.width / 2, p.y + margin);
          tableRender.calculateLayout();
        }
      }

      if (this.labelRenders.length === 2 && !this.labelRenders[0].isVisible()) {
        const ind = 1;
        const p: any = this.axisPoints[ind];
        this.labelRenders[ind].setPosition(p.x, p.y + margin, 'right', 'top');
      }
    }
  }
  public calculateSplitLines(length, origin, stickCount, span, boundaryGap) {
    const show = get(this.axisParam, 'splitLine.show', false);
    if (!length || !show) {
      return;
    }
    // 计算竖直网格线
    const splitLines: any = [];
    const directionX = this.getCenter().y - this.getStart().y;
    let begin;
    let end;
    // 正向的竖向
    if (directionX < 0) {
      begin = { x: origin.x, y: origin.y };
      end = { x: origin.x, y: origin.y + length };
    } else {
      begin = { x: origin.x, y: origin.y };
      end = { x: origin.x, y: origin.y - length };
    }

    for (let i = 0; i < stickCount; i++) {
      if (i === 0) {
        continue;
      }
      const x = origin.x + boundaryGap + i * span;
      splitLines.push([
        pointMultiplyMatrix({ x, y: begin.y }, this.matrix),
        pointMultiplyMatrix({ x, y: end.y }, this.matrix),
      ]);
    }
    this.verticalSplitLines = splitLines;
  }
  public drawSplitLines(ctx) {
    let colors = get(this.axisParam, 'splitLine.lineStyle.color', '#c0c0c0');
    if (!(colors instanceof Array)) {
      colors = [colors];
    }
    const lineWidth = get(this.axisParam, 'splitLine.lineStyle.width', 1);
    const dash = get(this.axisParam, 'splitLine.lineStyle.type', 'solid') === 'dash' ? [2] : undefined;
    const colorSize = colors.length || 1;
    for (let i = 0; i < this.verticalSplitLines.length; i++) {
      const splitLine = this.verticalSplitLines[i];
      const color = colors[i % colorSize];
      drawLine(ctx, splitLine[0], splitLine[1], color, lineWidth, dash);
    }
  }

  public drawLabels(ctx) {
    const color = get(this.axisParam, 'axisLabel.color', '#000');
    if (this.labelRenders && get(this.axisParam, 'axisLabel.show') !== false) {
      for (let i = 0; i < this.axisPoints.length && i < this.labelRenders.length; i++) {
        // let inside = get(this.axisParam.axisLabel, 'inside');
        // if (!inside && this.labelRenders.length > 1) {
        //     // x 轴隐藏第一个label
        //     if (i == 0) {
        //        continue;
        //     }
        // }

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

  public calculateLabels(width) {
    return calculateValueLabels(width, this.minValue, this.maxValue, this.minSpan, this.labelFormatter, this.axisParam);
  }

  public getTargetValue = targetValue => this.getTargetValueFromCategoryAxis(targetValue);
}

export default HorizontalAxis;

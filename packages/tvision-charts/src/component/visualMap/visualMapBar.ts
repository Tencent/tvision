/* eslint-disable no-unused-vars */
import Rect from '../../interface/Rect';
import BasicRenderItem from '../../render/BasicRenderItem';
import {
  checkPoint,
  getUseableColor,
  getRectCenter,
  isFun,
  isNum,
  unionRect,
  validateValue,
  getColorFromArray,
  equal,
  getPercentFromRange,
  getValueFromRange,
} from '../../utils/commonUtil';
import { drawArc, drawRect, isInRect, validateRect } from '../../utils/drawUtil';
import {
  getInverseMatrix,
  getScaleMatrix,
  getTranslateMatrix,
  Matrix,
  matrixMultiply,
  pointMultiplyMatrix,
} from '../../utils/matrixUtil';
import VisualMapButton from './visualMapButton';

export default class VisualMapBar extends BasicRenderItem {
  public value = 0;
  // visualMap的拖动的起始按钮
  public startBtn: VisualMapButton = new VisualMapButton();
  // visualMap的拖动的结束按钮
  public endBtn: VisualMapButton = new VisualMapButton();
  // visualMap的起始值
  public startPercent = 0;
  // visualMap的结束值
  public endPercent = 1;
  // visualMap的渐变颜色
  public colorArray: string[];
  // 当前的选中的按钮
  public selectedBtn: VisualMapButton | null = null;
  // 上次的位置
  public lastPos;
  public valueChange: Function;
  // visualMap的轨道宽度
  public barWidth = 30;
  // visualMap的轨道高度
  public height = 150;
  // visualMap的宽度
  public width = 30;
  public matrix: Matrix;
  // 鼠标在在visualMap的轨道上hover时的圆圈中心
  public circlePos;
  public constructor() {
    super();
    this.handleBtnDrag = this.handleBtnDrag.bind(this);
    this.startBtn.setBorderWidth(1);
    this.startBtn.setBorderRadius(3);
    this.endBtn.setBorderWidth(1);
    this.endBtn.setBorderRadius(3);
  }
  public onChange(fun) {
    this.valueChange = fun;
  }
  public fireChange() {
    if (isFun(this.valueChange)) {
      this.valueChange({ startPercent: this.startPercent, endPercent: this.endPercent });
    }
  }
  public setColorArray(colorArray) {
    this.colorArray = colorArray;
  }
  public setStartPercent(percent, notFire = true) {
    const v = validateValue(0, this.endPercent, percent);
    if (v !== this.startPercent) {
      this.startPercent = v;
      this.setNeedRecalculate(true);
      if (!notFire) {
        this.fireChange();
      }
    }
  }
  public getStartPercent() {
    return this.startPercent;
  }

  public setEndPercent(value, notFire = true) {
    const v = validateValue(this.startPercent, 1, value);
    if (v !== this.endPercent) {
      this.endPercent = v;
      this.setNeedRecalculate(true);
      if (!notFire) {
        this.fireChange();
      }
    }
  }
  public getEndPercent() {
    return this.endPercent;
  }
  // setValue(value) {
  //    const v = validateValue(this.range.min, this.range.max, value);
  //     if (this.isNum(v)) {
  //         this.value = v;
  //     }
  // }
  public setBarWidth(width: number) {
    if (this.barWidth !== width) {
      this.barWidth = width;
      this.setNeedRecalculate(true);
    }
  }
  public setWidth(width: number) {
    if (this.width !== width) {
      this.width = width;
      this.setNeedRecalculate(true);
    }
  }
  public setHeight(height: number) {
    if (this.height !== height) {
      this.height = height;
      this.setNeedRecalculate(true);
    }
  }

  public getRect() {
    const startBtnRect = this.startBtn.getRect();
    const endBtnRect = this.endBtn.getRect();
    const rect = { x: this.x, y: this.y, width: this.barWidth, height: this.height };
    return unionRect(rect, unionRect(startBtnRect, endBtnRect));
  }
  // getValue() {
  //     return this.value;
  // }
  public isNum(v): boolean {
    return typeof v === 'number';
  }

  /**
   * 获取visualMap的轨道的rect
   * @returns
   */
  public getBarRect() {
    const startBtnSize = this.startBtn.getRect();
    const endBtnSize = this.endBtn.getRect();
    return {
      x: (this.width - this.barWidth) / 2,
      y: this.y + endBtnSize.height,
      width: this.barWidth,
      height: this.height - endBtnSize.height - startBtnSize.height,
    };
  }

  public calculateBar() {
    const btnHeight = 10;
    const btnWidth = this.barWidth + 4;
    this.endBtn.setWidth(btnWidth);
    this.endBtn.setHeight(btnHeight);
    this.startBtn.setWidth(btnWidth);
    this.startBtn.setHeight(btnHeight);
    const matrix = this.createMatrix();
    this.matrix = matrix;
    const endBtnCenter = pointMultiplyMatrix({ x: 0.5, y: this.endPercent }, matrix);
    const startBtnCenter = pointMultiplyMatrix({ x: 0.5, y: this.startPercent }, matrix);
    this.startBtn.setPositionTop(startBtnCenter);
    this.endBtn.setPositionBottom(endBtnCenter);
    this.setNeedRecalculate(false);
    this.setNeedRepaint(true);
  }

  public calculateLayout(rect = null) {
    if (validateRect(rect)) {
      super.calculateLayout(rect);
    }
    this.calculateBar();
  }

  // 从canvas画布上的xy计算出value值
  public getValueFromPos(x, y) {
    const inverseMatrix = getInverseMatrix(this.matrix);
    const pos = { x, y };
    if (checkPoint(pos)) {
      const { y: value } = pointMultiplyMatrix(pos, inverseMatrix) || {};
      return value;
    }
  }

  /**
   * 根据value的取值范围计算出颜色
   * @param value
   * @param 取值范围
   * @returns 颜色
   */
  public calculateColor(value, { min, max }) {
    const minValue = getValueFromRange({ min, max }, this.startPercent);
    const maxValue = getValueFromRange({ min, max }, this.endPercent);
    if (isNum(value)) {
      if (value >= minValue && (value < maxValue || maxValue === max)) {
        if (isNum(min) && isNum(max)) {
          let percent;
          if (equal(minValue, maxValue)) {
            percent = 0;
          } else {
            percent = getPercentFromRange({ min, max }, value);
          }
          return getColorFromArray(this.colorArray, percent);
        }
      }
    }
  }

  public getMatrix() {
    return this.matrix;
  }

  public beforeDraw(ctx) {
    const rect = this.getRect();
    if (rect && ctx) {
      ctx.save();
      ctx.clearRect(rect.x, rect.y, rect.width, rect.height);
      ctx.restore();
    }
  }

  /**
   * 变换矩阵，用来把0～1投影到canvas上
   * @returns
   */
  public createMatrix() {
    const barRect = this.getBarRect();
    const sourceRect = {
      x: 0,
      y: 0,
      height: 1,
      width: 1,
    };
    const yScale = sourceRect.height === 0 || barRect.height === 0 ? 0 : barRect.height / sourceRect.height;
    const xScale = sourceRect.width === 0 || barRect.width === 0 ? 0 : barRect.width / sourceRect.width;
    const scaleMatrix = getScaleMatrix(xScale, yScale);
    const sourceTranslate = getTranslateMatrix(-sourceRect.x, -sourceRect.y);
    const targetTranslateInverse = getTranslateMatrix(barRect.x, barRect.y + barRect.height);
    const yMirrorMatrix = new Matrix([
      [1, 0, 0],
      [0, -1, 0],
      [0, 0, 1],
    ]);
    const matrix = matrixMultiply(sourceTranslate, yMirrorMatrix, scaleMatrix, targetTranslateInverse);
    return matrix;
  }

  public draw(ctx: CanvasRenderingContext2D) {
    const barRect = this.getBarRect();
    const center = getRectCenter(barRect);

    const hexColorArray = getUseableColor(this.colorArray);
    let grad = null;
    if (hexColorArray.length > 1) {
      // 颜色渐变
      grad = ctx.createLinearGradient(center.x, barRect.y, center.x, barRect.y + barRect.height);
      const indexSize = hexColorArray.length - 1;
      hexColorArray.forEach((color, index) => {
        const percent = (indexSize - index) / indexSize;
        grad.addColorStop(percent, color);
      });
    } else if (hexColorArray.length === 1) {
      // eslint-disable-next-line prefer-destructuring
      grad = hexColorArray[0];
    }

    const endBtnCenter = pointMultiplyMatrix({ x: 0.5, y: this.endPercent }, this.matrix);
    const startBtnCenter = pointMultiplyMatrix({ x: 0.5, y: this.startPercent }, this.matrix);
    // 轨道区域描边
    drawRect(ctx, barRect.x, barRect.y, barRect.width, barRect.height, null, '#ccc');
    const rectForFill: Rect = {
      x: barRect.x,
      y: endBtnCenter.y,
      height: Math.abs(endBtnCenter.y - startBtnCenter.y),
      width: barRect.width,
    };
    ctx.save();
    ctx.beginPath();
    ctx.rect(rectForFill.x, rectForFill.y, rectForFill.width, rectForFill.height);
    ctx.clip();
    drawRect(ctx, barRect.x, barRect.y, barRect.width, barRect.height, null, grad);

    ctx.restore();
    const startBtnColor = getColorFromArray(hexColorArray, this.startPercent);
    const endBtnColor = getColorFromArray(hexColorArray, this.endPercent);

    this.startBtn.setFillColor(startBtnColor);
    this.endBtn.setFillColor(endBtnColor);
    // 绘制起始位置按钮
    this.startBtn.draw(ctx);
    // 绘制终止位置按钮
    this.endBtn.draw(ctx);
    if (checkPoint(this.circlePos) && isInRect(barRect, this.circlePos.x, this.circlePos.y)) {
      // 绘制鼠标在轨道区域hover时的圆圈。
      drawArc(ctx, this.circlePos.x, this.circlePos.y, 3, '#ffffff', null);
    }
  }

  public handleBtnDrag({ lastPos, target, x, y }) {
    const inverseMatrix = getInverseMatrix(this.matrix);
    const { y: oldValue } = pointMultiplyMatrix(lastPos, inverseMatrix) || {};
    const { y: newValue } = pointMultiplyMatrix({ x, y }, inverseMatrix) || {};
    // 差值
    const delta = newValue - oldValue;

    if (!isNaN(delta) && Infinity !== delta && this.isNum(delta)) {
      if (target === this.startBtn) {
        // 修改起始值
        this.setStartPercent(delta + this.startPercent, false);
      } else if (target === this.endBtn) {
        // 修改终止值
        this.setEndPercent(delta + this.endPercent, false);
      }
    }
  }

  public onMouseDown(x, y, _target, _event) {
    const startBtnRect = this.startBtn.getRect();
    const endBtnRect = this.endBtn.getRect();
    if (validateRect(startBtnRect) && isInRect(startBtnRect, x, y)) {
      // 起始按钮为选中按钮
      this.selectedBtn = this.startBtn;
    } else if (validateRect(endBtnRect) && isInRect(endBtnRect, x, y)) {
      // 终止按钮为选中按钮
      this.selectedBtn = this.endBtn;
    }

    const p = { x, y };
    if (checkPoint(p)) {
      this.lastPos = p;
    } else {
      this.lastPos = null;
    }

    const rect = this.getRect();
    if (validateRect(rect) &&  checkPoint(p) && isInRect(rect, p.x, p.y)) {
      return true;
    }
  }

  public onMouseUp(_x, _y, _target, _event) {
    this.selectedBtn = null;
    this.lastPos = null;
  }

  public onMouseMove(x, y, _target, _event) {
    if (checkPoint(this.lastPos) && checkPoint({ x, y }) && this.selectedBtn) {
      const inverseMatrix = getInverseMatrix(this.matrix);
      if (inverseMatrix) {
        const { y: oldValue } = pointMultiplyMatrix({ x: this.lastPos.x, y: this.lastPos.y }, inverseMatrix);
        const { y: newValue } = pointMultiplyMatrix({ x, y }, inverseMatrix);
        const delta = newValue - oldValue;
        if (this.selectedBtn === this.startBtn && this.isNum(delta)) {
          const v = validateValue(0, 1, this.startPercent + delta);
          this.setStartPercent(v, false);
        } else if (this.selectedBtn === this.endBtn) {
          const v = validateValue(0, 1, this.endPercent + delta);
          this.setEndPercent(v, false);
        }
      }

      this.lastPos = { x, y };
    } else {
      this.selectedBtn = null;
      this.lastPos = null;
    }
    this.circlePos = { x, y };
  }
}

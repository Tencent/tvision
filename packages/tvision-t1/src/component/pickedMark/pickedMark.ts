import { ValueRange } from '../../interface/ValueRange';
import { equal, get, isNum } from '../../utils/commonUtil';
import { Matrix, pointMultiplyMatrix } from '../../utils/matrixUtil';
import BasicRenderItem from '../../render/BasicRenderItem';
import { calculateRect, validateRect } from '../../utils/drawUtil';
import Rect from '../../interface/Rect';

/**
 * 点击画布时绘制的矩形用来表示选中块
 */
export default class PickMark extends BasicRenderItem {
  matrix: Matrix = new Matrix();
  // 取值范围
  valueRange: ValueRange;
  // data索引
  dataIndex: number;
  shadowStyle: any;
  clipRect: Rect;
  rect: Rect;
  // 设置变换矩阵
  setMatrix(matrix: Matrix) {
    this.matrix = matrix;
  }
  setClipRect(rect) {
    this.clipRect = rect;
  }
  /**
   * 设置取值范围
   * @param range
   */
  setValueRange(range) {
    this.valueRange = range;
  }
  /**
   * 设置索引
   * @param dataIndex
   */
  setIndex(dataIndex) {
    this.dataIndex = dataIndex;
  }
  setShadowStyle(shadowStyle) {
    this.shadowStyle = shadowStyle;
  }
  /**
 * 计算布局
 * @returns
 */
  calculateLayout() {
    if (!this.valueRange || !isNum(this.valueRange.min) || !isNum(this.valueRange.max)) {
      return;
    }
    // 向左移动半个刻度
    const xStart = this.dataIndex - 0.5;
    // 向右移动半个刻度
    const xEnd = this.dataIndex + 0.5;
    // 获取填充矩形的四个角
    const points = [
      pointMultiplyMatrix({ x: xStart, y: this.valueRange.min }, this.matrix),
      pointMultiplyMatrix({ x: xEnd, y: this.valueRange.min }, this.matrix),
      pointMultiplyMatrix({ x: xEnd, y: this.valueRange.max }, this.matrix),
      pointMultiplyMatrix({ x: xStart, y: this.valueRange.max }, this.matrix),
    ];

    const rect = calculateRect(points);
    this.rect = rect;
    this.x = rect.x;
    this.y = rect.y;
  }
  /**
 * 绘制方法
 * @param ctx
 * @returns
 */
  draw(ctx) {
    if (!validateRect(this.rect)) {
      this.calculateLayout();
    }
    if (!this.isVisible() || !(this.dataIndex >= 0) || !validateRect(this.rect)) {
      return;
    }
    const color = get(this.shadowStyle, 'color', '#E5E5E5');
    let opacity = get(this.shadowStyle, 'opacity');
    if (typeof opacity !== 'number') {
      opacity = 0.5;
    }
    ctx.save();
    if (validateRect(this.clipRect)) {
      ctx.beginPath();
      ctx.rect(this.clipRect.x, this.clipRect.y, this.clipRect.width, this.clipRect.height);
      ctx.clip();
    }
    // 填充区域的path
    if (validateRect(this.rect)) {
      ctx.beginPath();
      ctx.rect(this.rect.x, this.rect.y, this.rect.width, this.rect.height);
      ctx.globalAlpha = opacity;
      ctx.fillStyle = color;

      if (!equal(this.shadowStyle.shadowColor, null)) {
        // 填充区域的阴影
        ctx.shadowColor = this.shadowStyle.shadowColor;
        if (!equal(this.shadowStyle.shadowBlur, null)) {
          ctx.shadowBlur = this.shadowStyle.shadowBlur;
        }
        if (!equal(this.shadowStyle.shadowOffsetX, null)) {
          ctx.shadowOffsetX = this.shadowStyle.shadowOffsetX;
        }
        if (!equal(this.shadowStyle.shadowOffsetY, null)) {
          ctx.shadowOffsetY = this.shadowStyle.shadowOffsetY;
        }
      }
      ctx.fill();
    }
    ctx.restore();
  }
}

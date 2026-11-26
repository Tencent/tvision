import { LegendItem } from './legendItem';
import { getTextWidth, getFontHeight, drawLine, drawText } from '../../utils/drawUtil';

export class ChartLineLegendItem extends LegendItem {
  // 尺寸
  public size;
  // x的值
  public x;
  // y的值
  public y;
  // 宽度
  public width;
  // 高度
  public height;
  // 圆角
  public pointRadius;
  public constructor(name, color) {
    super();
    this.name = name;
    this.color = color;
    this.pointRadius = 12;
  }
  /**
 * 计算位置
 * @returns
 */
  public calculateSize() {
    const labelWidth = getTextWidth(this.name, this.font);
    const height = getFontHeight(this.font);
    const width = labelWidth + 60;
    this.width = width;
    this.height = height;
    return { width, height, labelWidth };
  }
  /**
   * 获取尺寸
   * @returns
   */
  public getSize = () => {
    if (!this.size) {
      this.size = this.calculateSize();
    }
    return this.size;
  };
  /**
   * 绘制方法
   * @param ctx
   */
  public draw = (ctx) => {
    const size = this.getSize();
    const disableColor = '#ccc';
    const lineStart = { x: this.x, y: this.y + size.height / 2 };
    const lineEnd = { x: this.x + 40, y: this.y + size.height / 2 };
    const color = this.isDisable() ? disableColor : this.color;
    const center = { x: (lineStart.x + lineEnd.x) / 2, y: this.y + size.height / 2 };
    drawLine(ctx, lineStart, lineEnd, color, 2);
    ctx.save();
    ctx.beginPath();
    ctx.arc(center.x, center.y, this.pointRadius / 2, 0, 2 * Math.PI);
    ctx.closePath();
    ctx.lineWidth = 1;
    ctx.strokeStyle = this.isDisable() ? disableColor : this.color;
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    drawText(ctx, this.name, this.x + 45, this.y, this.isDisable() ? color : '#000', this.font);
  };
}

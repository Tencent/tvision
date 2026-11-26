import { LegendItem } from './legendItem';
import { getTextWidth, getFontHeight, drawText, getTextSize } from '../../utils/drawUtil';

/**
 * 默认的图例类型
 */
export class TCloudLegendItem extends LegendItem {
  // 尺寸
  public size;
  // x值
  public x;
  // y的值
  public y;
  // 宽度
  public width;
  // 高度
  public height;
  // 圆角
  public pointRadius = 12;
  public paddingLeft = 10;
  // 色块的宽度
  public colorWidth = 16;
  // 色块的高度
  public colorHeight = 4;
  public colorPaddingLR = 4;
  public constructor() {
    super();
  }
  /**
   * 计算尺寸
   * @returns
   */
  public calculateSize() {
    const labelWidth = getTextWidth(this.showName, this.font);
    const height = getFontHeight(this.font);
    const width = labelWidth + this.paddingLeft + this.colorWidth + 2 * this.colorPaddingLR;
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
    const rect = this.getRect();
    const text = this.getShowName();
    const fontColor = this.fontColor || '#000';
    const textSize = getTextSize(text, this.font);
    if (1 > 0) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(
        this.x + this.paddingLeft + this.colorPaddingLR,
        this.y + (rect.height - this.colorHeight) / 2,
        this.colorWidth,
        this.colorHeight,
      );
      ctx.fillStyle = this.isDisable() ? this.getGrayColor() : this.color;
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    if (rect.width > textSize.width) {
      const x = rect.x + rect.width - textSize.width;
      const y = rect.y  + (rect.height) / 2;
      drawText(ctx, text, x, y, this.isDisable() ? this.getGrayColor() : fontColor, this.font, 'start', 'middle');
    }
  };
}

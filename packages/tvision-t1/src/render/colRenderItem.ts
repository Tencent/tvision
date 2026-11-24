import { drawText, getTextSize } from '../utils/drawUtil';
import { FontProperty, buildFontProperty } from '../utils/FontProperty';

export default class ColRenderItem {
  // td
  public text: string;
  // 颜色
  public color: string;
  // 字体
  public font: string;
  // 字体属性
  public fontProperty: FontProperty;
  // x值
  public x: Number;
  // y值
  public y: Number;
  // 宽度
  public width: Number;
  // 高度
  public height: Number;
  // 尺寸
  public size;
  public constructor(text, color, font, textStyle) {
    let label = text;
    if (typeof label === 'number' && isNaN(label)) {
      label = `${label}`;
    }
    this.fontProperty = buildFontProperty(font);
    this.mergeStyle(textStyle);
    this.text = label;
    this.color = color;
  }
  /**
   * 添加样式
   * @param textStyle
   */
  public mergeStyle(textStyle) {
    if (textStyle) {
      if (textStyle.fontStyle) {
        this.fontProperty.setFontStyle(textStyle.fontStyle);
      }
      if (textStyle.fontSize) {
        // 设置字体大小
        if (!isNaN(textStyle.fontSize) && textStyle.fontSize !== '') {
          // 自动添加px单位
          this.fontProperty.setFontSize(`${textStyle.fontSize}px`);
        } else {
          this.fontProperty.setFontSize(textStyle.fontSize);
        }
      }
      if (textStyle.fontFamily) {
        // 设置字体
        this.fontProperty.setFontFamily(textStyle.fontFamily);
      }
      if (textStyle.fontWeight) {
        this.fontProperty.setFontWeight(textStyle.fontWeight);
      }
    }
    this.font = this.fontProperty.toString();
  }
  /**
   * 绘制方法
   * @param ctx
   */
  public draw(ctx) {
    drawText(ctx, this.text, this.x, this.y, this.color, this.font);
  }
  /**
   * 设置坐标
   * @param x
   * @param y
   */
  public setPosition(x, y) {
    this.x = x;
    this.y = y;
  }
  /**
   * 获取label大小
   * @returns
   */
  public getSize() {
    if (!this.size) {
      this.size = getTextSize(this.text, this.font);
    }
    return this.size;
  }
}

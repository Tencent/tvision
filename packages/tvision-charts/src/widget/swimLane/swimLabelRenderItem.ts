import { RectSize } from '../../interface/Rect';
import BasicRenderItem from '../../render/BasicRenderItem';
import RotateTextRender from '../../render/rotateTextRender';

/**
 * RotateTextRender不是继承自BasicRenderItem，不能直接用在TRRenderItem中
 */
export default class SwimLaneLabelRenderItem extends BasicRenderItem {
  // 尺寸
  public size: RectSize;
  // 文本
  public oldText;
  // 背景色
  public bgColor;
  public textRender = new RotateTextRender();
  public setText(text) {
    this.oldText = this.textRender.getText() ? this.textRender.getText() : text;
    this.textRender.setText(text);
    this.needCalculate = true;
  }
  /**
   * 设置字体
   * @param font
   */
  public setFont(font) {
    this.textRender.setFont(font);
    this.needCalculate = true;
  }
  /**
   * 设置背景色
   * @param bgColor
   */
  public setBgColor(bgColor) {
    this.bgColor = bgColor;
  }
  /**
   * 设置颜色
   * @param color
   */
  public setColor(color) {
    this.textRender.setColor(color);
  }
  /**
   * 获取尺寸
   * @returns
   */
  public getSize() {
    if (this.textRender.getText() == null) {
      this.size = { width: 0, height: 0 };
    }
    if (this.needCalculate) {
      this.calculateSize();
    }
    return { width: this.size.width, height: this.size.height };
  }
  /**
   * 计算尺寸
   */
  public calculateSize() {
    this.textRender.calculateSize();
    this.size = this.textRender.getSize();
    this.needCalculate = false;
  }
  /**
   * 获取宽度
   * @returns
   */
  public getWidth() {
    const size = this.getSize();
    return size.width;
  }
  /**
 * 获取高度
 * @returns
 */
  public getHeight() {
    const size = this.getSize();
    return size.height;
  }

  public draw(ctx, rect) {
    this.textRender.setPosition(rect.x, rect.y + rect.height / 2, 'left', 'middle');
    this.textRender.draw(ctx);
  }
}

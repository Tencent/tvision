import Pipeline from '../../interface/pipeline';
import { ElementUI } from '../../interface/elementUI';
import { roundRectPath, drawText, isInRect, drawRect } from '../../utils/drawUtil';
import { DEFAULT_FONT_FAMILY } from '../../utils/constant';
export default class BtnNode extends Pipeline implements ElementUI {
  // 坐标
  public location: any = { x: 0, y: 0 };
  // 尺寸
  public size: any = { width: 45, height: 30 };
  // 图片对象
  public image: any = {};
  public drawNode: Function;
  public util: any = {};
  // 是否选中
  public selected = false;
  // 字体
  public font: string;
  // 文本
  public text: any;
  // 是否可见
  public visible: boolean;
  // click回调
  public callback: Function;
  public constructor(id: string, text: any) {
    super();
    this.setId(id);
    this.font = `12px ${DEFAULT_FONT_FAMILY}`;
    this.text = text;
    this.util = {
      roundRectPath,
      drawText,
      font: this.font,
    };
  }
  /**
   * 设置坐标
   * @param location
   */
  public setLocation(location: any) {
    this.location = location;
    this.dirtyItself();
  }
  /**
   * 设置是否可见
   * @param flag
   */
  public setVisible(flag: boolean) {
    this.visible = !!flag;
    this.dirtyItself();
  }
  /**
   * 是否可见
   * @returns
   */
  public isVisible() {
    return this.visible === true;
  }
  /**
 * 设置尺寸
 * @param size
 */
  public setSize(size: any) {
    this.size = size;
    this.dirtyItself();
  }
  /**
   * 设置图像对象
   * @param image
   */
  public setImage(image: any) {
    this.image = image;
    this.dirtyItself();
  }
  public setDrawNode(draw: Function) {
    this.drawNode = draw;
    this.dirtyItself();
  }
  /**
   * 绘制方法
   * @param ctx
   * @returns
   */
  public draw(ctx: any) {
    // 绘制灰色背景加文字
    if (!this.isVisible()) {
      return;
    }
    drawRect(
      ctx,
      this.location.x,
      this.location.y,
      this.size.width,
      this.size.height,
      '#DDDDDD',
      'rgba(238, 238, 238, 0.8)',
    );
    drawText(ctx, this.text || '重置', this.location.x + 10, this.location.y + 8, '#000000', this.font);
  }
  /**
   * 是否选中
   * @param mousePoint
   * @returns
   */
  public isSelected(mousePoint: { x: any; y: any }) {
    const rect = this.getRect();
    return isInRect(rect, mousePoint.x, mousePoint.y);
  }
  /**
   * 设置是否选中
   * @param selected
   */
  public setSelected(selected: boolean) {
    this.selected = selected;
    this.dirtyItself();
  }
  /**
   * 获取矩形区域
   * @returns
   */
  public getRect() {
    if (this.location != null && this.size != null) {
      return { x: this.location.x, y: this.location.y, width: this.size.width, height: this.size.height };
    }
  }
  /**
   * 清除矩形区域
   * @param ctx
   */
  public clearRect(ctx: {
    save: () => void;
    clearRect: (arg0: any, arg1: any, arg2: any, arg3: any) => void;
    restore: () => void;
  }) {
    ctx.save();
    if (this.location != null && this.size != null) {
      ctx.clearRect(this.location.x, this.location.y, this.size.width, this.size.height);
    }
    ctx.restore();
  }
}

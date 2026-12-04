import { equal } from '../../utils/commonUtil';
import { DEFAULT_FONT_FAMILY } from '../../utils/constant';

export class LegendItem {
  // 颜色
  public color: any;
  // 名字
  public name: any;
  public showName: any;
  // 字体
  public font = `12px ${DEFAULT_FONT_FAMILY}`;
  // 字体颜色
  public fontColor: any;
  // x值
  public x: any;
  // y值
  public y: any;
  // id
  public id: String;
  // 是否响应事件
  public disable: boolean;
  // 获取尺寸
  public getSize: Function;
  // 绘制方法
  public draw: Function;
  // 灰色
  public grayColor: any = '#ccc';
  public eventHandler: any;
  /**
   * 设置id
   * @param id
   */
  public setId(id) {
    this.id = id;
  }
  /**
   * 获取id
   * @returns
   */
  public getId() {
    return this.id;
  }
  public setGrayColor(grayColor) {
    this.grayColor = grayColor;
  }
  public getGrayColor() {
    return this.grayColor;
  }
  /**
   * 获取名称
   * @returns
   */
  public getName() {
    return this.name;
  }
  /**
   * 设置名称
   * @param name
   */
  public setName(name) {
    this.name = name;
  }
  public getShowName() {
    return this.showName;
  }
  public setShowName(showName) {
    this.showName = showName;
  }
  /**
   * 设置字体
   * @param font
   */
  public setFont(font) {
    this.font = font;
  }
  /**
   * 设置字体颜色
   * @param fontColor
   */
  public setFontColor(fontColor) {
    this.fontColor = fontColor;
  }
  /**
   * 获取颜色
   * @returns
   */
  public getColor() {
    return this.color;
  }
  /**
   * 设置颜色
   * @param color
   */
  public setColor(color) {
    this.color = color;
  }
  /**
   * 是否禁用
   * @returns
   */
  public isDisable() {
    return this.disable;
  }
  /**
   * 设置为禁用
   * @param disable
   */
  public setDisable(disable) {
    this.disable = disable;
  }
  /**
   * 获取坐标
   * @returns
   */
  public getPosition() {
    return { x: this.x, y: this.y };
  }
  /**
   * 设置左坐标
   * @param x
   * @param y
   */
  public setPosition(x, y) {
    this.x = x;
    this.y = y;
  }
  public setEventHandler(eventHandler) {
    this.eventHandler = eventHandler;
  }
  /**
   * 获取矩形
   * @returns
   */
  public getRect() {
    const size = this.getSize();
    if (size && !equal(size.width, null) && !equal(size.height, null) && !equal(this.x, null) && !equal(this.y, null)) {
      return { x: this.x, y: this.y, width: size.width, height: size.height };
    }
    throw 'rect of legendItem has not been initialized!';
  }
}

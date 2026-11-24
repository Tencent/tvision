import { drawArc } from '../../utils/drawUtil';
import { get } from '../../utils/commonUtil';

export default class SwimPoint {
  // 索引
  public index;
  // 数据
  public data;
  public swimLane;
  // x值
  public x = 0;
  // y值
  public y = 0;
  // 半径
  public radius = 4;
  // 颜色
  public color = '#000000';
  /**
   * 设置索引
   * @param index
   */
  public setIndex(index) {
    this.index = index;
  }
  /**
   * 获取索引
   * @returns
   */
  public getIndex() {
    return this.index;
  }
  /**
   * 设置data
   * @param data
   */
  public setData(data) {
    this.data = data;
  }
  /**
   * 获取data
   * @returns
   */
  public getData() {
    return this.data;
  }
  /**
   * 获取item
   * @returns
   */
  public getItem() {
    return this.data;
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
   * 设置半径
   */
  public setRadius(radius) {
    this.radius = radius;
  }
  /**
   * 获取半径
   * @returns
   */
  public getRadius() {
    return this.radius;
  }
  /**
   * 获取颜色
   * @returns
   */
  public getColor() {
    return this.color;
  }
  public getFromData(path, defaultValue = undefined) {
    return get(this.data, path, defaultValue);
  }
  /**
   * 绘制方法
   * @param ctx
   */
  public draw(ctx) {
    drawArc(ctx, this.x, this.y, this.radius, this.color, this.color);
  }
}

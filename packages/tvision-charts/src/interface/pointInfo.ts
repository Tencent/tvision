import { set, get } from '../utils/commonUtil';

export default class PointInfo {
  // 绘制的坐标的位置
  public point;
  // x 轴的真实值
  public xValue;
  // y 轴的真实值
  public yValue;
  // 对应的索引值
  public index;
  // 自定义数据

  public additionalData: any = {};
  public value;
  public constructor(point) {
    this.point = point;
  }
  /**
   * 获取位置
   * @returns
   */
  public getPoint() {
    return this.point;
  }
  /**
   * 设置位置
   * @param value
   */
  public setPoint(value) {
    this.point = value;
  }
  /**
   * 获取x的原始值
   * @returns
   */
  public getXValue() {
    return this.xValue;
  }
  /**
   * 设置x的原始值
   * @param value
   */
  public setXValue(value) {
    this.xValue = value;
  }
  /**
   * 获取y的原始值
   * @returns
   */
  public getYValue() {
    return this.yValue;
  }
  /**
   * 设置y的原始值
   * @param value
   */
  public setYValue(value) {
    this.yValue = value;
  }
  /**
   * 设置 value 的值
   * @param value
   */
  public setValue(value) {
    this.value = value;
  }
  /**
   * 获取value
   * @returns
   */
  public getValue() {
    return this.value;
  }
  /**
   * 获取索引值
   * @returns
   */
  public getIndex() {
    return this.index;
  }
  /**
   * 设置索引值
   * @param value
   */
  public setIndex(value) {
    this.index = value;
  }
  /**
   * 设置额外数据
   * @param data
   */
  public setAdditionalData(data: any) {
    this.additionalData = data;
  }
  /**
   * 获取额外数据
   * @returns
   */
  public getAdditionalData(): any {
    return this.additionalData;
  }
  /**
   * 根据key值设置额外数据中的value
   * @param key
   * @param value
   */
  public setAdditionalDataByKey(key, value) {
    set(this.additionalData, key, value);
  }
  /**
   * 根据key值获取额外数据的value
   * @param key
   * @returns
   */
  public getAdditionalDataByKey(key) {
    return get(this.additionalData, key);
  }
}

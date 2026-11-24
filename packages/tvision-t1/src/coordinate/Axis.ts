/* eslint-disable no-unused-vars */

export default interface Axis {
  // 获取某点到坐标轴的投射
  getProjection: Function;

  // 是否为“数值”坐标轴
  isValueAxis: () => boolean;

  // 是否为“竖直”坐标轴
  isVerticalAxis: () => boolean;

  // 获取坐标轴的参数
  getFromAxisParam(key: string, defaultValue?: any);

  // 获取开始位置 0～1
  getStart();

  // 获取结束位置 0～1
  getEnd();

  // 绘制坐标轴
  draw(ctx);
}

export interface ElementUI {
  /**
   * 绘制图标的pipeline
   * 1. 折线图的一条线
   * 2. 饼图的一个扇形/扇形环
   * 3，柱状图的一个柱状矩形
   * 4. ....
   */
  draw: Function;
  /**
   * 获取该pipeline所在的矩形区域
   */
  getRect: Function;
  /**
   * 获取pipeline的id。该id是uuid字符
   */
  getId: Function;
  /**
   * 获取pipeline的名字
   */
  getName: Function;
  /**
   * 销毁该pipeline对象
   */
  destroy: Function;
}

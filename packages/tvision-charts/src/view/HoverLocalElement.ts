import { isInRect, validateRect } from '../utils/drawUtil';
import { ChartCore } from '../chart-core';
import PrimitivePoint from '../interface/PrimitivePoint';
import { checkPoint } from '../utils/commonUtil';
import BasicRenderItem from '../render/BasicRenderItem';

export default class HoverLocalElement extends BasicRenderItem {
  // 鼠标的hove位置
  private hoverPos: PrimitivePoint;
  // chart的实例
  private chart: ChartCore;
  // hover 数据
  private hoverData: any;
  private pointRadius: number;
  public setChart(chart: ChartCore) {
    this.chart = chart;
  }
  public setHoverPosition(position: PrimitivePoint) {
    this.hoverPos = position;
  }
  public setHoverData(data) {
    this.hoverData = data;
  }
  public setPointRadius(radius) {
    this.pointRadius = radius;
  }
  /**
   * 获取hover坐标
   * @returns
   */
  public getHoverPosition() {
    return this.hoverPos;
  }
  public getHoverData() {
    return this.hoverData;
  }
  /**
   * 获取矩形区域
   * @returns
   */
  public getRect() {
    if (!this.chart.coordinateControl?.getCoordinate?.()) {
      return;
    }
    const rect = this.chart.coordinateControl.coordinate.getCoordinateRect();
    return rect;
  }
  /**
   * 销毁
   */
  public destroy() {
    this.chart = undefined;
    this.hoverData = undefined;
    this.hoverPos = undefined;
  }
  /**
   * 绘制方法
   */
  draw() {
    if (checkPoint(this.hoverPos) && this.isVisible() && this.chart) {
      const rect = this.chart.coordinateControl.coordinate.getCoordinateRect();
      if (validateRect(rect) && isInRect(rect, this.hoverPos.x, this.hoverPos.y)) {
        this.chart.drawMarkPoints(this.hoverPos.x, this.hoverPos.y, this.hoverData, this.pointRadius);
      }
    }
  }
}

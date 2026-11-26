import PrimitivePoint from '../interface/PrimitivePoint';
import BasicRenderItem from '../render/BasicRenderItem';
import { checkPoint, getRectCenter, quicklyFindInArray, unionRect } from '../utils/commonUtil';
import { buildPath, calculateRect, drawLine, validateRect } from '../utils/drawUtil';
import { getPerpendicularVector, scale, vectorAdd, vectorNormalize, vectorSub } from '../utils/vectorUtil';

const LineDash = [2, 2];
export default class AnnotationMarkLine extends BasicRenderItem {
  // 起点
  public start: PrimitivePoint;
  // 结束点
  public end: PrimitivePoint;
  // 三角形
  public triangle: TriangleRender;
  // 线颜色
  public lineColor: string | null | undefined = '';
  // 线宽
  public lineWidth: 1;
  // 虚线数组
  public lineDash = LineDash.concat();
  public constructor() {
    super();
    this.start = { x: 0, y: 0 };
    this.end = { x: 0, y: 0 };
    this.triangle = new TriangleRender();
    this.setTriangleFillColor(this.lineColor as any);
    this.triangle.setTriangleSize(8);
    this.add(this.triangle);
  }
  /**
   * 设置线的颜色
   * @param color
   */
  public setLineColor(color: string) {
    this.lineColor = color;
  }
  /**
   * 三角形边框颜色
   * @param color
   */
  public setTriangleStrokeColor(color: string) {
    this.triangle.setStrokeColor(color);
  }
  /**
   * 三角形填充色
   * @param color
   */
  public setTriangleFillColor(color: string) {
    this.triangle.setFillColor(color);
  }
  /**
   * 三角形大小
   * @param num
   */
  public setTriangleSize(num) {
    this.triangle.setTriangleSize(num);
  }
  /**
   * 设置线宽
   * @param lineWidth
   */
  public setLineWidth(lineWidth) {
    this.lineWidth = lineWidth;
  }
  /**
   * 获取矩形区域
   * @returns
   */
  public getRect() {
    const rect = this.triangle.getRect();
    const lineRect = calculateRect([this.start, this.end]);
    const allRect = unionRect(rect, lineRect);
    return allRect;
  }
  /**
   * 设置起点
   * @param start
   */
  public setStart(start: PrimitivePoint) {
    this.start = start;
    this.triangle.setTopPoint(start);
    this.triangle.setDirection(vectorSub(this.end, start));
  }
  /**
   * 鼠标移动到三角形时调用
   * @param callback
   * @param data
   */
  public setTriangleOnEnterCallback(callback, data) {
    this.triangle.setEnterCallback(callback, data);
  }
  /**
   * 鼠标移出三角形后调用
   * @param callback
   * @param data
   */
  public setTriangleOnLeaveCallback(callback, data) {
    this.triangle.setLeaveCallback(callback, data);
  }
  /**
   * 计算位置
   */
  public calculateLayout() {
    this.triangle.calculateLayout();
  }

  public setEnd(end: PrimitivePoint) {
    this.end = end;
    this.triangle.setDirection(vectorSub(end, this.start));
  }
  /**
   * 获取尺寸
   * @returns
   */
  public getSize() {
    return this.getRect();
  }
  /**
   * 绘制方法
   * @param ctx
   */
  public draw(ctx) {
    drawLine(ctx, this.start, this.end, this.lineColor, this.lineWidth, this.lineDash);
    this.triangle.draw(ctx);
  }
}

export class TriangleRender extends BasicRenderItem {
  // 矩形尺寸
  public rectSize: number;
  // 三角形顶点
  public topPoint: PrimitivePoint;
  // 三角形方向
  public direction: PrimitivePoint;
  // 填充色
  public fillColor = '';
  // 边框色
  public strokeColor = '';
  // 三角形的点
  public points: Array<PrimitivePoint> = [];
  // hover回调
  public hoverCallback: Function;
  // hover回调的参数
  public hoverCallbackData: any;
  // 鼠标移出后的回调
  public leaveCallback: Function;
  // 鼠标移出后的回调的参数
  public leaveCallbackData: any;
  /**
   * 设置顶点
   * @param p
   */
  public setTopPoint(p: PrimitivePoint) {
    this.topPoint = p;
  }
  /**
   * 设置三角形尺寸
   * @param num
   */
  public setTriangleSize(num: number) {
    this.rectSize = num;
  }
  /**
   * 设置填充颜色
   * @param color
   */
  public setFillColor(color) {
    this.fillColor = color;
  }
  /**
   * 设置边框色
   * @param color
   */
  public setStrokeColor(color) {
    this.strokeColor = color;
  }
  /**
   * 设置方向
   * @param direction
   */
  public setDirection(direction: PrimitivePoint) {
    this.direction = direction;
  }
  /**
   * 鼠标进入三角形的回调
   * @param callback
   * @param data
   */
  public setEnterCallback(callback, data) {
    this.hoverCallback = callback;
    this.hoverCallbackData = data;
  }
  /**
   * 鼠标移出三角形时的回调
   * @param callback
   * @param data
   */
  public setLeaveCallback(callback, data) {
    this.leaveCallback = callback;
    this.leaveCallbackData = data;
  }
  /**
   * 计算位置
   */
  public calculateLayout() {
    const negativeDirection = { x: -this.direction.x, y: -this.direction.y };
    const normalNegativeDir = vectorNormalize(negativeDirection);
    const separatorPoint = vectorAdd(this.topPoint, scale(normalNegativeDir, this.rectSize));
    const perpendicular = getPerpendicularVector(this.direction) as PrimitivePoint;
    const negativePerpendicular = { x: -perpendicular?.x, y: -perpendicular?.y };
    const p1 = vectorAdd(separatorPoint, scale(perpendicular, 0.5 * this.rectSize));
    const p2 = vectorAdd(separatorPoint, scale(negativePerpendicular, 0.5 * this.rectSize));

    this.points = [this.topPoint, p1, p2];
  }
  /**
   * 获取矩形区域
   * @returns
   */
  public getRect() {
    const rect = calculateRect(this.points) as any;
    return rect;
  }
  /**
   * 计算三角形中心
   * @returns
   */
  public getTriangleCenter() {
    const rect = calculateRect(this.points);
    if (validateRect(rect)) {
      return getRectCenter(rect);
    }
  }

  public onMouseEnter(x, y, target, event) {
    const point = this.getTriangleCenter();
    const ps = [point, this.topPoint, { x, y }];
    const thePoint = quicklyFindInArray(ps, (p) => {
      if (checkPoint(p)) {
        return p;
      }
    });
    this.hoverCallback?.({ x: thePoint.x, y: thePoint.y, data: this.hoverCallbackData }, event, target);
  }

  public onMouseLeave(x, y, target, event) {
    this.leaveCallback({ x, y, data: this.leaveCallbackData }, event, target);
  }
  /**
 * 绘制方法
 * @param ctx
 */
  public draw(ctx) {
    if (this.points.length > 0) {
      ctx.save();
      ctx.beginPath();
      buildPath(ctx, this.points, true);
      ctx.closePath();

      if (this.fillColor) {
        ctx.fillStyle = this.fillColor;
        ctx.fill();
      }
      if (this.strokeColor) {
        ctx.strokeStyle = this.strokeColor;
        ctx.stroke();
      }
      ctx.restore();
    }
  }
}

import PrimitivePoint from '../../interface/PrimitivePoint';
import { checkPoint, equal, getByPath, isNum, isString, unionRect } from '../../utils/commonUtil';
import { calculateRect, drawArc, extendRect, getCtx, getQuadraticCurvePointByPercent, isInRect, validateRect } from '../../utils/drawUtil';
import Animation from '../../animation/animation';
import { distance, getVectorRealAngle, vector } from '../../utils/vectorUtil';
import { getRotate, getTranslateMatrix, matrixMultiply, pointMultiplyMatrix } from '../../utils/matrixUtil';
import RotateTextRender from '../../render/rotateTextRender';
import { FontProperty } from '../../utils/FontProperty';
import Rect from '../../interface/Rect';
import BasicRenderItem from '../../render/BasicRenderItem';

const defaultScatterColor = 'blue';
export class Scatter extends BasicRenderItem {
  // x坐标
  x: number;
  // y坐标
  y: number;
  // 半径
  radius: number;
  // id
  id: string;
  // 数据
  data: any;
  // 动画
  animation = false;
  // 动画任务
  animationTask: Animation;
  // 透明度
  opactity = 1;
  // 颜色
  color;
  textRender: RotateTextRender;
  // 文本样式
  textStyle;
  // 文本
  text: string;
  // 矩形区域
  rect: Rect;
  // tooltip配置
  tooltipConfig;
  visualMapColor: string;
  private additionData;
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  onClick: (eventPos: PrimitivePoint) => void;
  /**
   * 设置坐标
   * @param x
   * @param y
   */
  setPosition(x: number, y: number) {
    this.x = x;
    this.y = y;
  }
  /**
   * 设置额外数据
   * @param data
   */
  setAdditionData(data) {
    this.additionData = data;
  }
  /**
   * 获取额外的data
   * @returns
   */
  getAdditionData() {
    return this.additionData;
  }
  /**
   * 设置文本
   * @param str
   */
  setText(str: string) {
    this.text = str;
  }
  /**
   * 设置click回调
   * @param callback
   */
  setOnClick(callback) {
    this.onClick = callback;
  }
  /**
   * 设置颜色
   * @param color
   */
  setColor(color) {
    this.color = color;
  }
  /**
   * 设置是否展示动画
   * @param flag
   */
  setAnimation(flag = true) {
    this.animation = flag;
  }
  setData(data) {
    this.data = data;
  }
  getPosition() {
    return { x: this.x, y: this.y };
  }
  getId() {
    return this.id;
  }
  setId(id) {
    this.id = id;
  }
  /**
   * 设置文本样式
   * @param textStyle
   */
  setTextStyle(textStyle) {
    this.textStyle = textStyle;
  }
  /**
 * 设置tooltip配置
 * @param config
 */
  setTooltipConfig(config) {
    this.tooltipConfig = config;
  }
  public setVisualMapColor(color) {
    this.visualMapColor = color;
    this.dirtyItself();
  }

  isHover(param: PrimitivePoint) {
    const pos = { x: this.x, y: this.y };
    if (checkPoint(param) && checkPoint(pos)) {
      const distanceLen = distance(param, pos);
      if (distanceLen < this.radius) {
        return true;
      }
    }
  }
  /**
   * 计算布局
   * @returns
   */
  public calculateSize(): void {
    this.rect = null;
    if (!this.isVisible()) {
      return;
    }
    let textRect;
    if ((isNum(this.text) || isString(this.text))) {
      if (!this.textRender) {
        this.textRender = new RotateTextRender(this.text);
      }
      const fontProperty = new FontProperty();
      fontProperty.setMap(this.textStyle);
      this.textRender.setFont(fontProperty.toString());
      this.textRender.calculateSize();
      this.textRender.setPosition(this.x, this.y, 'center', 'middle');
      this.textRender.setColor(this.textStyle?.color);
      textRect = this.textRender.getRect();
    }

    const nodeRect = extendRect({ x: this.x, y: this.y, width: 0, height: 0 }, this.radius, this.radius);
    const rect = unionRect(textRect, nodeRect);
    this.rect = rect;
  }
  /**
   * 获取矩形区域
   * @returns
   */
  getRect() {
    if (this.isNeedRecalculate() || !validateRect(this.rect)) {
      this.calculateSize();
    }
    return this.rect;
  }
  private buildAnimationObj() {
    const total = 2000;
    return  new Animation(total, (time) => {
      const percent = time / total;
      this.opactity = percent;
      this.dirtyItself();
    }, this.data);
  }
  /**
   * 绘制方法
   * @param ctx
   */
  draw(ctx) {
    const color = this.color || this.visualMapColor || defaultScatterColor;
    drawArc(ctx, this.x, this.y, this.radius, null, color, this.opactity);
    if (this.textRender) {
      this.textRender.draw(ctx);
    }
    if (this.animation) {
      if (!this.animationTask) {
        this.animationTask = this.buildAnimationObj();
        this.animationTask.run();
      } else {
        if (this.animationTask.hasDone()) {
          this.animationTask = this.buildAnimationObj();
          this.animationTask.run();
        }
      }
    }
  }
  /**
   * 设置半径
   * @param radius
   */
  setRadius(radius) {
    this.radius = radius;
  }
}


let cacheCanvas;
let cacheCanvasTimer;
const getShadowCanvas = () => {
  if (cacheCanvasTimer) {
    clearTimeout(cacheCanvasTimer);
    cacheCanvasTimer = undefined;
  }
  if (!cacheCanvas) {
    cacheCanvas = document.createElement('canvas');
  }
  cacheCanvasTimer = setTimeout(() => {
    cacheCanvas = undefined;
  }, 2000);
  return cacheCanvas;
};

const halfArrowHeight = 3;
const arrowWidth = 4;
const defaultFlowColor = 'blue';
export class FlowLink extends BasicRenderItem {
  // from坐标
  fromPoint: PrimitivePoint;
  // to坐标
  toPoint: PrimitivePoint;
  // 控制点
  controlPoint: PrimitivePoint;
  // from 节点
  scatterSource: Scatter;
  // to节点
  scatterTarget: Scatter;
  // 箭头坐标
  arrowPoint: PrimitivePoint;
  // 箭头方向
  arrowDirection: PrimitivePoint;
  // 动画任务
  animationTask: Animation;
  // 动画
  animation = false;
  // 箭头尺寸
  arrowSize = 2;
  // 颜色
  color: string;
  // 线宽
  lineWidth: Number = 1;
  // toolitp配置
  tooltipConfig;
  // 数据
  data;
  hoverState = false;
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  onClick: (p: PrimitivePoint) => void;
  // 设置data
  setData(data) {
    this.data = data;
  }
  /**
   * 设置hover状态
   * @param flag
   */
  setHoverState(flag) {
    this.hoverState = flag;
  }
  /**
   * 设置颜色
   * @param color
   */
  setColor(color) {
    this.color = color;
  }
  /**
   * 设置click回调
   * @param callback
   */
  setOnClick(callback) {
    this.onClick = callback;
  }
  /**
   * 设置线宽
   * @param lineWidth
   */
  setLineWidth(lineWidth) {
    if (lineWidth) {
      this.lineWidth = lineWidth;
    }
  }
  /**
   * 设置tooltip配置
   * @param config
   */
  setTooltipConfig(config) {
    this.tooltipConfig = config;
  }
  /**
   * 设置是否展示动画
   * @param flag
   */
  setAnimation(flag = true) {
    this.animation = flag;
  }

  buildHoverFinishTask() {
    this.setHoverState(true);
    this.dirtyItself();
    return () => {
      this.setHoverState(false);
      this.dirtyItself();
    };
  }
  isIntersect = (point: PrimitivePoint) => {
    const rect = this.getRect();
    if (!validateRect(rect) || !isInRect(rect, point?.x, point.y)) {
      return false;
    }
    const canvas = getShadowCanvas();
    const offlineCtx = getCtx(canvas);
    if (!offlineCtx?.isPointInStroke) {
      return false;
    }
    offlineCtx.lineWidth = 2;
    offlineCtx.beginPath();
    this.buildPath(offlineCtx);
    const flag = offlineCtx.isPointInStroke?.(point.x, point.y);
    return flag;
  };
  isHover(param: PrimitivePoint) {
    if (checkPoint(param)) {
      return this.isIntersect(param);
    }
  }
  /**
   * 获取矩形区域
   * @returns
   */
  public getRect() {
    this.calculateSize();
    if (checkPoint(this.fromPoint) && checkPoint(this.toPoint)) {
      let rect = calculateRect([this.fromPoint, this.toPoint, this.controlPoint]);
      rect = extendRect(rect, this.arrowSize + 4, this.arrowSize + 4);
      return rect;
    }
  }
  setTagetNode(node: Scatter) {
    this.scatterTarget = node;
    this.dirtyItself();
  }
  setSourceNode(node: Scatter) {
    this.scatterSource = node;
    this.dirtyItself();
  }
  private isSamePoint(point1: PrimitivePoint, point2: PrimitivePoint) {
    if (point1 === point2) {
      return true;
    }
    if (equal(point1.x, point2.x) && equal(point1.y, point2.y)) {
      return true;
    }
    return false;
  }
  /**
   * 计算位置
   */
  public calculateSize(): void {
    this.fromPoint = this.scatterSource?.getPosition();
    this.toPoint = this.scatterTarget?.getPosition();
    this.controlPoint = this.calculateControlPoint(this.fromPoint, this.toPoint);
  }
  private calculateControlPoint(p1: PrimitivePoint, p2: PrimitivePoint) {
    if (checkPoint(p1) && checkPoint(p2) && !this.isSamePoint(p1, p2)) {
      const horizontalVector = { x: 1, y: 0 };
      const direction = vector(p1, p2);
      const angle = getVectorRealAngle(direction, horizontalVector);
      const rotate = getRotate(-angle);
      const translate = getTranslateMatrix(-p1.x, -p1.y);
      const inverse = matrixMultiply(translate, rotate);
      const temp = pointMultiplyMatrix(p2, inverse);
      const length = distance(p1, p2);
      const worldMatrix = matrixMultiply(getRotate(angle), getTranslateMatrix(p1.x, p1.y));
      const ctrlPointAfterInverse = {
        x: temp.x / 2,
        y: length / 10,
      };
      const originCtrlPoint = pointMultiplyMatrix(ctrlPointAfterInverse, worldMatrix);
      return originCtrlPoint;
    }
  }
  /**
   * 检测是否是有效坐标
   * @returns
   */
  private checkAllPoint() {
    return checkPoint(this.fromPoint) && checkPoint(this.toPoint) && checkPoint(this.controlPoint);
  }
  buildPath(ctx: CanvasRenderingContext2D) {
    if (this.checkAllPoint()) {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(this.fromPoint.x, this.fromPoint.y);
      ctx.quadraticCurveTo(this.controlPoint.x, this.controlPoint.y, this.toPoint.x, this.toPoint.y);
      ctx.restore();
    }
  }
  private buildAnimationObj() {
    const total = 3500;
    return  new Animation(total, (time) => {
      const percent = time / total;
      this.arrowPoint  = null;
      this.arrowDirection = null;
      if (this.checkAllPoint()) {
        this.arrowPoint = getQuadraticCurvePointByPercent(this.fromPoint, this.toPoint, this.controlPoint, percent);
        this.arrowDirection = this.calculateTangent(this.fromPoint, this.toPoint, this.controlPoint, percent);
      }
      this.dirtyItself();
    }, null);
  }

  public drawLinkArrow(ctx, arrowHead: PrimitivePoint, directionVector: PrimitivePoint) {
    if (checkPoint(arrowHead) && checkPoint(directionVector)) {
      const horizontal = { x: 1, y: 0 };
      // 和x方向的夹角
      const angle = getVectorRealAngle(directionVector, horizontal);
      this.drawArrowhead(ctx, arrowHead.x, arrowHead.y, angle);
    }
  }
  /**
   * 绘制箭头
   * @param ctx
   * @param x
   * @param y
   * @param radians
   */
  public drawArrowhead(ctx, x, y, radians) {
    const color = this.color || defaultFlowColor;
    ctx.save();
    ctx.beginPath();
    ctx.translate(x, y);
    ctx.rotate(radians);
    ctx.strokeStyle = color;
    ctx.moveTo(0, 0);
    ctx.lineTo(-(this.arrowSize + arrowWidth), this.arrowSize + halfArrowHeight);
    ctx.lineTo(-(this.arrowSize + arrowWidth), -(this.arrowSize + halfArrowHeight));
    ctx.closePath();
    ctx.restore();
    ctx.fillStyle = color;
    ctx.fill();
  }
  getLineStyleForDraw() {
    if (this.hoverState) {
      const lineStyle = getByPath(this.data, ['state', 'hover', 'lineStyle'], {});
      return {
        color: lineStyle.color || this.color || defaultFlowColor,
        lineWidth: lineStyle.width || this.lineWidth,
      };
    }
    return {
      color: this.color || defaultFlowColor,
      lineWidth: this.lineWidth,
    };
  }
  /**
 * 绘制方法
 * @param ctx
 */
  draw(ctx) {
    const { color, lineWidth } = this.getLineStyleForDraw();
    if (checkPoint(this.fromPoint) && checkPoint(this.toPoint)) {
      ctx.save();
      ctx.lineWidth = lineWidth;
      this.buildPath(ctx);
      ctx.strokeStyle = color;
      ctx.stroke();
      ctx.restore();
    }
    if (checkPoint(this.arrowPoint) && this.arrowDirection && this.animation) {
      this.drawLinkArrow(ctx, this.arrowPoint, this.arrowDirection);
    }
    if (this.animation) {
      if (!this.animationTask) {
        this.animationTask = this.buildAnimationObj();
        this.animationTask.run();
      } else {
        if (this.animationTask.hasDone()) {
          this.animationTask = this.buildAnimationObj();
          this.animationTask.run();
        }
      }
    }
  }

  private calculateTangent(
    from: PrimitivePoint,
    to: PrimitivePoint,
    controlPoint: PrimitivePoint,
    percent,
  ) {
    if (this.checkAllPoint()) {
      if (percent < 1 && percent > 0) {
        // 二次bezier参数方程求导
        const p = {
          x: 2 * (percent - 1) * from.x + 2 * (1 - 2 * percent) * controlPoint.x + 2 * percent * to.x,
          y: 2 * (percent - 1) * from.y + 2 * (1 - 2 * percent) * controlPoint.y + 2 * percent * to.y,
        };
        return p;
      }
    }
  }
}

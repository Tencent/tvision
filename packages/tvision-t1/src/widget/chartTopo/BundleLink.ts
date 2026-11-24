import {
  getInverseMatrix,
  getRotate,
  getTranslateMatrix,
  matrixMultiply,
  pointMultiplyMatrix,
} from '../../utils/matrixUtil';
import PrimitivePoint from '../../interface/PrimitivePoint';
import { checkPoint, convertToNum, createRectFromCenter, equal, quicklyForEach } from '../../utils/commonUtil';
import { getVectorAngle, getVectorRealAngle, scale, vectorAdd, vectorSub, distance } from '../../utils/vectorUtil';
import { ElementUI } from '../../interface/elementUI';
import Pipeline from '../../interface/pipeline';
import { calculateRect, cubicBezier, getCtx, mergeRect, quadraticBezier, validateRect } from '../../utils/drawUtil';
import Rect, { RectSize } from '../../interface/Rect';
import RotateTextRender from '../../render/rotateTextRender';
import { NodeStyleStatus } from '../../utils/constant';
import { DEFAULT_LINE_APPEND_WIDTH } from './TopoCommon';
import { buildDomLikeLayout } from '../../utils/layoutUtil';
import { VirtualFlexLayout } from '../../render/FlexLayout';
const bezierFactor = 0.1;
export interface Curve {
  curveStart: PrimitivePoint; // bezier曲线的起始点
  curveEnd: PrimitivePoint; // bezier曲线结束点
  controlPoint?: PrimitivePoint; // bezier曲线控制点
  controlPoints?: PrimitivePoint[];
}

export interface LinkContent {
  buildLinkContent(text, config: any, isSelect: boolean, isHover: boolean): VirtualFlexLayout | undefined;
}

function curveMultiplyMatrix(curve, matrix): Curve {
  const result: Curve = {
    curveStart: pointMultiplyMatrix(curve.curveStart, matrix),
    curveEnd: pointMultiplyMatrix(curve.curveEnd, matrix),
    controlPoint: pointMultiplyMatrix(curve.controlPoint, matrix),
  };
  return result;
}

export function getCurveRect(curve: Curve) {
  if (checkPoint(curve.curveStart) && checkPoint(curve.curveEnd)) {
    let pointArray = [curve.curveStart, curve.curveEnd, curve.controlPoint];
    if (curve.controlPoints instanceof Array) {
      pointArray = pointArray.concat(curve.controlPoints);
    }
    return calculateRect(pointArray);
  }
}

export class CurveLineBase extends Pipeline implements LinkContent {
  parentLink: Pipeline;
  constructor(ele: Pipeline) {
    super();
    this.parentLink = ele;
  }
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  buildPath: (ctx: CanvasRenderingContext2D) => void;
  getArrow(arrowHead: PrimitivePoint, arrowDirection: PrimitivePoint) {
    return {
      arrowHead,
      arrowDirection,
    };
  }
  getRect(): Rect | undefined | null {
    return null;
  }
  isIntersect = (point: PrimitivePoint, canvas: HTMLCanvasElement = null, lineAppendWidth?: number) => {
    const offlineCanvas = canvas ? canvas : document.createElement('canvas');
    const offlineCtx = getCtx(offlineCanvas);
    offlineCtx.lineWidth = lineAppendWidth ?? DEFAULT_LINE_APPEND_WIDTH;
    offlineCtx.beginPath();
    this.buildPath(offlineCtx);
    return offlineCtx.isPointInStroke?.(point.x, point.y);
  };
  // 曲线的起止点（由各子类实现，供蚂蚁线方向判定使用）
  getFromToPoint: () => { from: PrimitivePoint; to: PrimitivePoint };
  comparePointByDistance = (from: PrimitivePoint, to: PrimitivePoint) => {
    if (checkPoint(from) && checkPoint(to)) {
      // 因为贝塞尔曲线结束段和箭头有一定误差。如果距离小于10，则认为是同一个点
      if (distance(from, to) < 10) {
        return true;
      }
    }
    return false;
  };
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  // drawLabelStr: (ctx: CanvasRenderingContext2D, label, isSelect) => void;
  drawLine = (ctx: CanvasRenderingContext2D, { color, lineWidth, lineDash, lineDashOffset, arrowHeadPoint = null }) => {
    ctx.save();
    ctx.beginPath();
    this.buildPath(ctx);

    if (lineDash?.length > 0) {
      ctx.setLineDash(lineDash);
    }
    // 蚂蚁线动画方向判定（对齐 v2 365428bb feat: 优化链路动画的方向）：
    // 曲线终点靠近箭头（10px 容差）且曲线自上而下（from.y > to.y）时按正偏移动画，
    // 否则反向；getFromToPoint 不可用时保持原有的反向默认
    const { from, to } = this.getFromToPoint?.() || {};
    if (checkPoint(to)) {
      // >= 而非 >：水平链路（from.y === to.y）同样纳入方向判定（对齐 v2 36e0b6f2）
      const isSamePoint = this.comparePointByDistance(to, arrowHeadPoint) && from.y >= to.y;
      ctx.lineDashOffset = isSamePoint ? -lineDashOffset : lineDashOffset;
    } else {
      ctx.lineDashOffset = -lineDashOffset;
    }
    if (color) {
      ctx.strokeStyle = color;
    }
    if (lineWidth >= 0) {
      ctx.lineWidth = lineWidth;
    }
    ctx.stroke();
    ctx.restore();
  };
  draw(ctx: CanvasRenderingContext2D) {
    this.drawLine(ctx, {} as any);
  }
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  buildTextRender: (font, label) => RotateTextRender | undefined | null;
  getLinkLineCenter: () => PrimitivePoint;
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  buildLinkContent(config: any, canvasSize: RectSize, isSelect, isHover): VirtualFlexLayout | undefined {
    if (!config) {
      return;
    }
    const pos = this.getLinkLineCenter();
    const ele = buildDomLikeLayout({
      config,
      parent: null,
      eventHandler: this.eventHandler,
      imageFetchCallback: () => {

      },
    });
    if (checkPoint(pos)) {
      const width = convertToNum(canvasSize?.width, 400);
      const height = convertToNum(canvasSize?.height, 400);
      let styleStatus = NodeStyleStatus.Normal;
      if (isHover) {
        styleStatus = NodeStyleStatus.Hover;
      }
      // 链路 content：选中态优先，避免选中样式被 hover 覆盖（对齐 v2 8d6317ac）
      if (isSelect) {
        styleStatus = NodeStyleStatus.Selected;
      }
      ele.calculateComputedStyle?.(styleStatus);
      ele.calculateLayout({ x: pos.x, y: pos.y, width, height });
      const contentRect = ele.getRect();
      const cRect = createRectFromCenter(pos, contentRect);
      if (validateRect(cRect)) {
        ele.calculateLayout({
          x: cRect.x,
          y: cRect.y,
          width,
          height,
        });
      }
      return ele;
    }
  }
}

export class CurveLine extends CurveLineBase implements ElementUI {
  curve: Curve;
  buildPath = (ctx: CanvasRenderingContext2D) => {
    const start = this.curve.curveStart;
    const end = this.curve.curveEnd;
    const controlPoint = this.curve.controlPoint;
    ctx.moveTo(start.x, start.y);
    ctx.quadraticCurveTo(controlPoint.x, controlPoint.y, end.x, end.y);
  };
  getFromToPoint = () => {
    const start = this.curve.curveStart;
    const end = this.curve.curveEnd;
    return {
      from: start,
      to: end,
    };
  }
  getLinkLineCenter = () => {
    // eslint-disable-next-line max-len
    const valueFun = (start: number, control: number, end: number, t) => (1 - t) * (1 - t) * start + 2 * t * (1 - t) * control + t * t * end;
    const x = valueFun(this.curve.curveStart.x, this.curve.controlPoint.x, this.curve.curveEnd.x, 0.5);
    const y = valueFun(this.curve.curveStart.y, this.curve.controlPoint.y, this.curve.curveEnd.y, 0.5);
    return { x, y };
  }

  getRect() {
    return getCurveRect(this.curve);
  }

  buildTextRender = (label, font) => {
    if (label) {
      const center = this.getLinkLineCenter();
      // textRender.parallelLine(center, { x: 1, y: 0 });
      if (checkPoint(center)) {
        const textRender = new RotateTextRender(label);
        textRender.setFont(font);
        textRender.setPosition(center.x, center.y, 'center', 'middle');
        return textRender;
      }
    }
  };
}

export class DoubleCurveLine extends CurveLineBase implements ElementUI {
  constructor(parentLink: Pipeline) {
    super(parentLink);
  }
  // public：构造双曲线时由外部赋值（buildDoubleCurveLine / BundleLinkGroup 计算完曲线后写入）
  // （v2 124a8d20 因 TopoLink 需读 curves[0].curveEnd 判方向而改 public；
  //  master 已把方向判定下沉到 CurveLineBase.drawLine + getFromToPoint，此处仅剩外部赋值这一必要原因）
  public curves: Curve[];
  gap = 10;
  label;
  inverse = false; // from和to的位置在curves中是否是倒序的
  setLabel(label: string) {
    this.label = label;
  }
  isInverse() {
    return this.inverse;
  }
  setInverse(flag) {
    this.inverse = flag;
  }
  getRect() {
    let rect;
    this.curves?.forEach((curve: Curve) => {
      rect = mergeRect(getCurveRect(curve), rect);
    });
    return rect;
  }
  buildPath = (ctx: CanvasRenderingContext2D) => {
    if (this.curves.length == 2) {
      const curve1 = this.curves[0];
      const curve2 = this.curves[1];
      ctx.moveTo(curve1.curveStart.x, curve1.curveStart.y);
      ctx.quadraticCurveTo(curve1.controlPoint.x, curve1.controlPoint.y, curve1.curveEnd.x, curve1.curveEnd.y);
      ctx.lineTo(curve2.curveEnd.x, curve2.curveEnd.y);
      ctx.quadraticCurveTo(curve2.controlPoint.x, curve2.controlPoint.y, curve2.curveStart.x, curve2.curveStart.y);
    }
  };
  /**
   * 双曲线的起止点。必须与 getArrow() 取同一组端点（curveEnd + isInverse 首尾），
   * 否则 CurveLineBase.drawLine 里「to 是否贴近箭头」恒不成立，双向链路的蚂蚁线
   * 方向判定会失效（对齐 v2 124a8d20：v2 是拿 curves[0].curveEnd 与箭头比对）。
   * 此前返回 curveStart —— 那是双曲线贴近节点的两端，与箭头位置差一个 gap，
   * 距离恒大于 10px 容差，导致 e0/e01 两条反向边都判为「非箭头端」。
   */
  getFromToPoint = () => {
    if (this.curves.length == 2) {
      const { arrowHead, arrowDirection } = this.getArrow();
      // arrowHead 为箭头端；反推另一端作为 from，保持 from→to 与箭头同向
      return {
        from: { x: arrowHead.x - arrowDirection.x, y: arrowHead.y - arrowDirection.y },
        to: { x: arrowHead.x, y: arrowHead.y },
      };
    }
    return { from: null, to: null };
  }
  getArrow() {
    let arrowFrom = this.curves[0].curveEnd;
    let arrowTo = this.curves[1].curveEnd;
    if (this.isInverse()) {
      arrowFrom = this.curves[1].curveEnd;
      arrowTo = this.curves[0].curveEnd;
    }
    return {
      arrowHead: arrowTo,
      arrowDirection: vectorSub(arrowTo, arrowFrom),
    };
  }
  getLinkLineCenter = () => scale(vectorAdd(this.curves[0].curveEnd, this.curves[1].curveEnd), 0.5)

  buildTextRender = (label, font) => {
    if (label) {
      const textRender = new RotateTextRender(label);
      textRender.setFont(font);
      const [curve1, curve2] = this.curves;
      const direction = vectorSub(curve1.curveEnd, curve2.curveEnd);
      const center = scale(vectorAdd(curve1.curveEnd, curve2.curveEnd), 0.5);
      textRender.parallelLine(center, direction);
      return textRender;
    }
  };

  // drawLabelStr = (ctx: CanvasRenderingContext2D, label, isSelect) => {
  //   const [curve1, curve2] = this.curves;
  //   const vector = vectorSub(curve1.curveEnd, curve2.curveEnd);
  //   const center = scale(vectorAdd(curve1.curveEnd, curve2.curveEnd), 0.5);
  //   const horizontalVector = { x: 1, y: 0 };
  //   const font = isSelect ? `normal bold ${12}px ${DEFAULT_FONT_FAMILY}` : `${12}px ${DEFAULT_FONT_FAMILY}`;
  //   let angle = getVectorAngle(vector, horizontalVector);
  //   const crossValue = vectorCross(vector, horizontalVector);
  //   if (crossValue > 0) {
  //     angle = Math.PI * 2 - angle;
  //   }
  //   while (angle < 0) {
  //     angle = angle + Math.PI * 2;
  //   }

  //   while (angle > Math.PI * 2) {
  //     angle = angle - Math.PI * 2;
  //   }
  //   if (angle > Math.PI / 2 && angle < (Math.PI * 3) / 2) {
  //     angle = angle + Math.PI;
  //   }
  //   if (label?.length > 0 && angle >= 0) {
  //     const size = getTextSize(label, font);
  //     const downOffset = { x: -size.width / 2, y: 0 };
  //     ctx.save();
  //     ctx.textAlign = 'start';
  //     ctx.textBaseline = 'top';
  //     ctx.font = font;
  //     ctx.translate(center.x, center.y);
  //     ctx.rotate(angle);
  //     ctx.fillText(label, downOffset.x, downOffset.y);
  //     ctx.restore();
  //   }
  // };
}

const UNBUNDLED_BEZIER = 'unbundled-bazier';
export class TreeRelationLink extends CurveLineBase implements ElementUI {
  direction: PrimitivePoint;
  curve: Curve;
  from: PrimitivePoint;
  to: PrimitivePoint;
  type = UNBUNDLED_BEZIER;
  setFrom(pos: PrimitivePoint) {
    this.from = pos;
  }
  setType(type) {
    this.type = type;
  }
  setTo(pos: PrimitivePoint) {
    this.to = pos;
  }
  setDirection(direct: PrimitivePoint) {
    this.direction = direct;
  }
  checkDirection() {
    if (checkPoint(this.direction) && !(equal(0, this.direction.x) && equal(0, this.direction.y))) {
      return true;
    }
    return false;
  }
  getRect() {
    return getCurveRect(this.curve);
  }
  static isQuadratic(type) {
    return type && type !== UNBUNDLED_BEZIER;
  }

  getLinkLineCenter = () => {
    let x;
    let y;
    if (TreeRelationLink.isQuadratic(this.type)) {
      x = quadraticBezier(0.5, this.curve.curveStart.x, this.curve.curveEnd.x, this.curve.controlPoint.x);
      y = quadraticBezier(0.5, this.curve.curveStart.y, this.curve.curveEnd.y, this.curve.controlPoint.y);
    } else {
      x = cubicBezier(
        0.5,
        this.curve.curveStart.x,
        this.curve.curveEnd.x,
        this.curve.controlPoints[0].x,
        this.curve.controlPoints[1].x,
      );
      y = cubicBezier(
        0.5,
        this.curve.curveStart.y,
        this.curve.curveEnd.y,
        this.curve.controlPoints[0].y,
        this.curve.controlPoints[1].y,
      );
    }
    return { x, y };
  }
  buildTextRender = (label, font) => {
    if (label) {
      const center = this.getLinkLineCenter();
      if (checkPoint(center)) {
        const textRender = new RotateTextRender(label);
        textRender.setFont(font);
        textRender.setPosition(center.x, center.y, 'center', 'middle');
        return textRender;
      }
    }
  };

  buildPath = (ctx: CanvasRenderingContext2D) => {
    if (this.curve) {
      const { curveEnd: end, curveStart: start, controlPoints: ctrls, controlPoint: ctrl } = this.curve;
      if (!TreeRelationLink.isQuadratic(this.type)) {
        if (checkPoint(start) && checkPoint(end) && checkPoint(ctrls[0]) && checkPoint(ctrls[1])) {
          ctx.moveTo(start.x, start.y);
          ctx.bezierCurveTo(ctrls[0].x, ctrls[0].y, ctrls[1].x, ctrls[1].y, end.x, end.y);
        }
      } else {
        if (checkPoint(start) && checkPoint(end) && checkPoint(ctrl)) {
          ctx.moveTo(start.x, start.y);
          ctx.quadraticCurveTo(ctrl.x, ctrl.y, end.x, end.y);
        }
      }
    }
  };
  getFromToPoint = () => {
    const { curveEnd: end, curveStart: start } = this.curve;
    if (checkPoint(end) && checkPoint(start)) {
      return { from: start, to: end };
    }
    return { from: null, to: null };
  };

  calculateLayout() {
    if (checkPoint(this.from) && checkPoint(this.to) && this.checkDirection()) {
      const horizontalVector = { x: 1, y: 0 };
      const angle = getVectorRealAngle(this.direction, horizontalVector);
      const rotate = getRotate(-angle);
      const translate = getTranslateMatrix(-this.from.x, -this.from.y);
      const inverse = matrixMultiply(translate, rotate);
      const worldMatrix = getInverseMatrix(inverse);
      const tempPoint = pointMultiplyMatrix(this.to, inverse);

      const firstControl = {
        x: tempPoint.x / 2,
        y: 0,
      };
      const secondControl = {
        x: (tempPoint.x * 1) / 4,
        y: tempPoint.y,
      };

      const quadraticControl = {
        x: tempPoint.x / 2,
        y: tempPoint.y,
      };

      const curve: Curve = {
        curveStart: this.from,
        curveEnd: this.to,
        controlPoint: pointMultiplyMatrix(quadraticControl, worldMatrix),
        controlPoints: [
          pointMultiplyMatrix(firstControl, worldMatrix),
          pointMultiplyMatrix(secondControl, worldMatrix),
        ],
      };
      this.curve = curve;
    }
  }
}

export class SimpleLink extends CurveLine implements ElementUI {
  from: PrimitivePoint;
  to: PrimitivePoint;
  data;
  constructor(from: PrimitivePoint, to: PrimitivePoint, data: any, parentLink: Pipeline) {
    super(parentLink);
    this.setLine(from, to);
    this.data = data;
  }
  setLine(from: PrimitivePoint, to: PrimitivePoint) {
    this.from = from;
    this.to = to;
  }
  getLinkLineCenter =() => {
    if (checkPoint(this.from) && checkPoint(this.to)) {
      const middlePoint = { x: (this.from.x + this.to.x) / 2, y: (this.from.y + this.to.y) / 2 };
      return middlePoint;
    }
  }
  getRect() {
    return calculateRect([this.from, this.to]);
  }
  buildPath = (ctx: CanvasRenderingContext2D): void => {
    if (checkPoint(this.from) && checkPoint(this.to)) {
      ctx.moveTo(this.from.x, this.from.y);
      ctx.lineTo(this.to.x, this.to.y);
    }
  }

  getFromToPoint = () => {
    if (checkPoint(this.to) && checkPoint(this.from)) {
      return { from: this.from, to: this.to };
    }
    return { from: null, to: null };
  };

  buildTextRender = (label, font) => {
    const textRender = new RotateTextRender();
    const fromPoint = this.from;
    const toPoint = this.to;
    const middlePoint = { x: (fromPoint.x + toPoint.x) / 2, y: (fromPoint.y + toPoint.y) / 2 };
    textRender.setText(label);
    textRender.setFont(font);
    textRender.calculateSize();
    if (!this.data?.parallel) {
      textRender.setPosition(middlePoint.x, middlePoint.y, 'center', 'middle');
    } else {
      textRender.parallelLine(middlePoint, vectorSub(toPoint, fromPoint), '50%', 'down');
    }
    return textRender;
  };
}

export default class BundleLinks extends Pipeline implements ElementUI {
  from: PrimitivePoint;
  to: PrimitivePoint;
  count: number;
  gap = 10; // link直线部分的间隔
  curveLines: DoubleCurveLine[];
  parentLink: Pipeline;
  constructor(parentLink: Pipeline) {
    super();
    this.parentLink = parentLink;
  }
  setFrom(pos: PrimitivePoint) {
    this.from = pos;
  }
  setTo(pos: PrimitivePoint) {
    this.to = pos;
  }
  setCount(count: number) {
    this.count = count;
  }
  getRect() {
    let rect;
    this.curveLines.forEach((curveLine: DoubleCurveLine) => {
      rect = mergeRect(rect, curveLine.getRect());
    });
    return rect;
  }
  calculateLayout() {
    if (checkPoint(this.from) && checkPoint(this.to) && (this.from.x != this.to.x || this.from.y != this.to.y)) {
      // 取整
      const c = Math.floor(this.count || 0);
      const horizontalVector = { x: 1, y: 0 };
      // 两点间的向量
      const vector = vectorSub(this.to, this.from);
      // 两点间中点
      const lineCenter = { x: (this.to.x + this.from.x) / 2, y: (this.to.y + this.from.y) / 2 };
      // 两向量间的角度 [0, Math.PI]
      let angle = getVectorAngle(vector, horizontalVector);
      // 向量叉乘
      const crossValue = vector.x * horizontalVector.y - vector.y * horizontalVector.x;
      if (crossValue > 0) {
        // 角度大于180
        angle = Math.PI * 2 - angle;
      }
      const translate = getTranslateMatrix(lineCenter.x, lineCenter.y);
      const rotate = getRotate(angle);
      const matrix = matrixMultiply(rotate, translate);
      // inverseMatrix用于把from到to的直线平移回原点，然后旋转到水平
      const inverseMatrix = getInverseMatrix(matrix);
      const from = pointMultiplyMatrix(this.from, inverseMatrix);
      const to = pointMultiplyMatrix(this.to, inverseMatrix);
      const curvesArray = this.getHorizontalCurves(from, to, c);
      this.curveLines = curvesArray.map((curves: Curve[]) => {
        const curveLine = new DoubleCurveLine(this.parentLink);
        curveLine.curves = curves.map((curve: Curve) => curveMultiplyMatrix(curve, matrix));
        return curveLine;
      });
    }
  }

  /**
   * from和to要求平行于水平线
   * @param from
   * @param to
   * @returns
   */
  getHorizontalCurves(from, to, count) {
    const array: Array<Array<Curve>> = [];
    for (let i = 0; i < count; i++) {
      const pos1 = getHorizontalCurvePosByIndex(from, count, i, this.gap);
      const pos2 = getHorizontalCurvePosByIndex(to, count, i, this.gap);
      array.push([getCurve(from, pos1, pos2), getCurve(to, pos2, pos1)]);
    }
    return array;
  }

  draw(ctx: CanvasRenderingContext2D) {
    quicklyForEach(this.curveLines, (curveLine: DoubleCurveLine) => {
      curveLine.drawLine(ctx, {} as any);
    });
  }
}

function getHorizontalCurvePosByIndex(pos: PrimitivePoint, count: number, index: number, gap: number) {
  const down = Math.floor(count / 2);
  let offset = down * gap;
  const isDouble = count % 2 === 0;
  if (isDouble) {
    offset = offset - gap / 2;
  }
  return { x: pos.x, y: pos.y - offset + index * gap };
}

function getHorizontalCurveByIndex(from, to, count, index, gap) {
  const pos1 = getHorizontalCurvePosByIndex(from, count, index, gap);
  const pos2 = getHorizontalCurvePosByIndex(to, count, index, gap);
  return [getCurve(from, pos1, pos2), getCurve(to, pos2, pos1)];
}

function getCurve(from, pos1, pos2): Curve {
  const curveStart = from;
  const curveEnd = vectorAdd(pos1, scale(vectorSub(pos2, pos1), bezierFactor));
  const controlPoint = pos1;
  return {
    curveStart,
    controlPoint,
    curveEnd,
  };
}

export function buildDoubleCurveLine(
  from: PrimitivePoint,
  to: PrimitivePoint,
  count: number,
  index: number,
  gap,
  parentLink: Pipeline,
): DoubleCurveLine {
  const horizontalVector = { x: 1, y: 0 };
  // 两点间中点
  const lineCenter = { x: (to.x + from.x) / 2, y: (to.y + from.y) / 2 };
  // 两点间的向量
  const vector = vectorSub(to, from);
  // 两向量间的角度 [0, Math.PI]
  let angle = getVectorAngle(vector, horizontalVector);
  // 向量叉乘
  const crossValue = vector.x * horizontalVector.y - vector.y * horizontalVector.x;
  if (crossValue > 0) {
    // 角度大于180
    angle = Math.PI * 2 - angle;
  }
  const rotate = getRotate(angle);
  const translate = getTranslateMatrix(lineCenter.x, lineCenter.y);
  const matrix = matrixMultiply(rotate, translate);
  // inverseMatrix用于把from到to的直线平移回原点，然后旋转到水平
  const inverseMatrix = getInverseMatrix(matrix);
  const fromPos = pointMultiplyMatrix(from, inverseMatrix);
  const toPos = pointMultiplyMatrix(to, inverseMatrix);
  const curves = getHorizontalCurveByIndex(fromPos, toPos, count, index, gap);
  const curveLine = new DoubleCurveLine(parentLink);
  curveLine.gap = gap;
  curveLine.curves = curves.map(curve => curveMultiplyMatrix(curve, matrix));
  return curveLine;
}

export function buildCurveLine(from: PrimitivePoint, to: PrimitivePoint, gap: number, parentLink: Pipeline): CurveLine {
  const horizontalVector = { x: 1, y: 0 };
  // 两点间的向量
  const vector = vectorSub(to, from);
  // 两点间中点
  const lineCenter = { x: (to.x + from.x) / 2, y: (to.y + from.y) / 2 };
  // 两向量间的角度 [0, Math.PI]
  let angle = getVectorAngle(vector, horizontalVector);
  // 向量叉乘
  const crossValue = vector.x * horizontalVector.y - vector.y * horizontalVector.x;
  if (crossValue > 0) {
    // 角度大于180
    angle = Math.PI * 2 - angle;
  }
  const translate = getTranslateMatrix(lineCenter.x, lineCenter.y);
  const rotate = getRotate(angle);
  const matrix = matrixMultiply(rotate, translate);
  // inverseMatrix用于把from到to的直线平移回原点，然后旋转到水平
  const inverseMatrix = getInverseMatrix(matrix);
  const fromPos = pointMultiplyMatrix(from, inverseMatrix);
  const toPos = pointMultiplyMatrix(to, inverseMatrix);
  const controlPoint = { x: 0, y: 0 + gap };

  const curve: Curve = {
    curveStart: fromPos,
    curveEnd: toPos,
    controlPoint,
  };

  const curveLine = new CurveLine(parentLink);
  curveLine.curve = curveMultiplyMatrix(curve, matrix);
  return curveLine;
}

export function buildTreeRelationLink(
  from: PrimitivePoint,
  to: PrimitivePoint,
  direction: PrimitivePoint,
  type: string = undefined,
  parentLink: Pipeline,
): TreeRelationLink {
  const curveLine = new TreeRelationLink(parentLink);
  curveLine.setFrom(from);
  curveLine.setTo(to);
  curveLine.setDirection(direction);
  curveLine.calculateLayout();
  if (type) {
    curveLine.setType(type);
  }
  return curveLine;
}

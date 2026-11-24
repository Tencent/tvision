/**
 * 参考资料 svgwg.org/svg-next/implnote.html#ArcImplementationNotes
 */

import PrimitivePoint from '../../interface/PrimitivePoint';
import { checkPoint, quicklyFindInArray, simpleFilter } from '../commonUtil';
import { getRotate, getTranslateMatrix, matrixMultiply, pointMultiplyMatrix } from '../matrixUtil';
import { scale, vectorAdd, vectorSub } from '../vectorUtil';

// 依据svgwg.org/svg-next/implnote.html#ArcImplementationNotes
function arcPathStepOne(p1: PrimitivePoint, p2: PrimitivePoint, angle: number) {
  const rotate = getRotate(-angle);
  return pointMultiplyMatrix(scale(vectorSub(p1, p2), 0.5), rotate);
}

// 依据svgwg.org/svg-next/implnote.html#ArcImplementationNotes
function arcPathStepTwo(rx: number, ry: number, p: PrimitivePoint): PrimitivePoint[] | undefined {
  // eslint-disable-next-line max-len
  const factor = (rx * rx * ry * ry - rx * rx * p.y * p.y - ry * ry * p.x * p.x) / (rx * rx * p.y * p.y + ry * ry * p.x * p.x);
  if (!(factor >= 0)) {
    return;
  }
  const sqrtValue = Math.sqrt(factor);
  const magicPoint: PrimitivePoint = {
    x: (rx * p.y) / ry,
    y: (-ry * p.x) / rx,
  };
  return [scale(magicPoint, sqrtValue), scale(magicPoint, -sqrtValue)];
}

// 依据svgwg.org/svg-next/implnote.html#ArcImplementationNotes
function arcPathStepThree(p1: PrimitivePoint, p2: PrimitivePoint, angle: number, c: PrimitivePoint) {
  const rotate = getRotate(angle);
  const cRotate = pointMultiplyMatrix(c, rotate);
  const lineCenter = scale(vectorAdd(p1, p2), 0.5);
  const result = vectorAdd(cRotate, lineCenter);
  return result;
}

/**
 * 计算椭圆的圆心位置，会有两个解
 * @param rx 椭圆在x轴上的半轴
 * @param ry 椭圆在y轴上的半轴
 * @param p1 弧线的起始点
 * @param p2 弧线的结束点
 * @param angle 椭圆的旋转角
 * @returns [center1, center2]
 */
export function getArcCenter(rx: number, ry: number, p1: PrimitivePoint, p2: PrimitivePoint, angle: number) {
  const tempPoint = arcPathStepOne(p1, p2, angle);
  const tempCenters = arcPathStepTwo(rx, ry, tempPoint);
  const centers = simpleFilter(tempCenters, (tCenter: PrimitivePoint) => arcPathStepThree(p1, p2, angle, tCenter));
  return centers;
}

export interface EllipseParam {
  x: number;
  y: number;
  radiusX: number;
  radiusY: number;
  rotation: number;
  startAngle: number;
  endAngle: number;
  anticlockwise: 1 | 0;
  large: 1 | 0;
}

/**
 * 计算椭圆上的点的参数方程的角，而非点和圆心形成的角
 * @param centerX 椭圆的圆心x
 * @param centerY 椭圆的圆心y
 * @param rx 椭圆在x轴上的半轴
 * @param ry 椭圆在y轴上的半轴
 * @param axisAngle 椭圆的旋转角度
 * @param point 椭圆上的点
 * @returns 椭圆参数方程的角度
 */
function getElliAngle(centerX, centerY, rx, ry, axisAngle, point) {
  const matrix = matrixMultiply(getTranslateMatrix(-centerX, -centerY), getRotate(-axisAngle));
  const p = pointMultiplyMatrix(point, matrix);
  const sina = p.y / ry;
  const cosa = p.x / rx;
  let angle = Math.acos(cosa);
  if (sina < 0) {
    angle = 2 * Math.PI - angle;
  }
  return angle;
}

// ctx.ellipse绘制所需的参数
export default function getEllipseParam(
  rx: number,
  ry: number,
  p1: PrimitivePoint,
  p2: PrimitivePoint,
  angle: number,
  large: 1 | 0,
  anticlockwise: 1 | 0,
): null | { center: PrimitivePoint; startAngle: number; endAngle: number; anticlockwise: boolean } {
  const centers = getArcCenter(rx, ry, p1, p2, angle);
  const result = quicklyFindInArray(centers, (center) => {
    if (checkPoint(center)) {
      let startAngle = getElliAngle(center.x, center.y, rx, ry, angle, p1);
      if (startAngle >= Math.PI * 2) {
        startAngle = startAngle - Math.PI * 2;
      }
      let endAngle = getElliAngle(center.x, center.y, rx, ry, angle, p2);
      if (startAngle > endAngle) {
        // 统一顺时针处理，结束角要大于起始角
        endAngle = endAngle + Math.PI * 2;
      }
      // 两个端点和椭圆圆心形成的夹角
      let offsetAngle = endAngle - startAngle;
      while (offsetAngle > Math.PI * 2) {
        offsetAngle = offsetAngle - Math.PI * 2;
      }
      if (anticlockwise == 0) {
        // 逆时针，取另一半角度
        offsetAngle = Math.PI * 2 - offsetAngle;
      }
      if ((large == 1 && offsetAngle >= Math.PI) || (large == 0 && offsetAngle < Math.PI)) {
        // 椭圆弧线分成两部分，角度大的部分，弧线也大
        return {
          center,
          startAngle,
          endAngle,
          anticlockwise: anticlockwise === 0,
        };
      }
    }
  });
  return result;
}

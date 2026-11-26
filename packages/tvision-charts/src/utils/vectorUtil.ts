import PrimitivePoint from '../interface/PrimitivePoint';
import { checkPoint } from './commonUtil';

/**
 * 两点间距离
 * @param p1
 * @param p2
 */
export function distance(p1, p2) {
  return Math.sqrt((p2.x - p1.x) * (p2.x - p1.x) + (p2.y - p1.y) * (p2.y - p1.y));
}

/**
 *P1-P2
 * @param p1
 * @param p2
 */
export function vectorSub(p1, p2) {
  return { x: p1.x - p2.x, y: p1.y - p2.y };
}

/**
 * P1+P2
 */
export function vectorAdd(p1, p2) {
  return { x: p1.x + p2.x, y: p1.y + p2.y };
}

/**
 * 向量缩放
 * @param point
 * @param factor
 */
export function scale(point, factor) {
  return { x: factor * point.x, y: factor * point.y };
}

/**
 * 构造从p1到p2的向量
 * @param p1
 * @param p2
 */
export function vector(p1, p2) {
  return vectorSub(p2, p1);
}

export function vectorNormalize(p): undefined | PrimitivePoint {
  const length = distance(p, { x: 0, y: 0 });
  if (length > 0) {
    return { x: p.x / length, y: p.y / length };
  }
}
/**
 * 向量点乘
 * @param v1
 * @param v2
 */
export function vectorDot(v1, v2) {
  return v1.x * v2.x + v1.y * v2.y;
}
/**
 * 夹角（0~Math.PI）返回负数，夹角(Math.pI ~Math.PI * 2)返回正数, 夹角为Math.PI的整数倍返回0
 * @param v1 非零向量
 * @param v2 非零向量
 * @returns
 */
export function vectorCross(v1, v2) {
  const crossValue = v1.x * v2.y - v1.y * v2.x;
  return crossValue;
}

/**
 *
 * @param v1 向量夹角[0 到 Math.PI]
 * @param v2
 */
export function getVectorAngle(v1, v2) {
  const cosa = (v1.x * v2.x + v1.y * v2.y)
    / (Math.sqrt(v1.x * v1.x + v1.y * v1.y) * Math.sqrt(v2.x * v2.x + v2.y * v2.y));
  return Math.acos(cosa);
}

/**
 * 向量夹角[0， 2*Math.PI）
 * @param v1
 * @param v2
 * @returns
 */
export function getVectorRealAngle(v1, v2) {
  const angle = getVectorAngle(v1, v2);
  const crossValue = vectorCross(v1, v2);
  if (crossValue > 0) {
    // 三四象限
    return Math.PI * 2 - angle;
  }
  return angle;
}

export function getVectorMod(v: PrimitivePoint) {
  return Math.sqrt(v.x * v.x + v.y * v.y);
}

/**
 * 获取垂直向量
 * @param vector
 */
export function getPerpendicularVector(vector: PrimitivePoint): undefined | PrimitivePoint {
  // x*x1 + y*y1 = 0;
  // y1 = -x/(x1*y)
  if (checkPoint(vector)) {
    if (!(vector.x === 0 && vector.y === 0)) {
      if (vector.x === 0) {
        return { x: 1, y: 0 };
      }
      if (vector.y === 0) {
        return { x: 0, y: 1 };
      }
      return vectorNormalize({ x: 1, y: -vector.x / vector.y });
    }
  }
}

/**
 * 求中点为point且垂直于向量vector，长度为length的线段
 * @param vector
 * @param point
 * @param length
 */
export function getPerpendicularLine(vector, point, length) {
  if (checkPoint(point)) {
    const v = getPerpendicularVector(vector);
    if (v) {
      const halfLength = 0.5 * length;
      const start = vectorSub(point, scale(v, halfLength));
      const end = vectorSub(point, scale(v, -halfLength));
      return { start, end };
    }
  }
}

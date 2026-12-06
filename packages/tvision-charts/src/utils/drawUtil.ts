/* eslint-disable max-len */
import PrimitivePoint from '../interface/PrimitivePoint';
import Rect, { RectSize } from '../interface/Rect';
import { Paddings } from '../interface/paddings';
import PointInfo from '../interface/pointInfo';
import {
  assign,
  checkPoint,
  checkSize,
  cloneArray,
  compareObjByKeys,
  convertPercent,
  convertToNum,
  equal,
  get,
  getByPath,
  getMax,
  getRectCenter,
  hex2Rgba,
  isFun,
  isNil,
  isNum,
  limitPointInRect,
  quicklyForEach,
  uuid,
} from './commonUtil';
import { BORDER_BOTTOM_LEFT_RADIUS_STR, BORDER_BOTTOM_RIGHT_RADIUS_STR, BORDER_TOP_LEFT_RADIUS_STR, BORDER_TOP_RIGHT_RADIUS_STR, BubblePosition, DASH_CONFIG, DEFAULT_FONT_FAMILY, Direction, HorizontalAlign, TEXT_BORDER_TYPE, VerticalAlign } from './constant';
import { Matrix, pointMultiplyMatrix } from './matrixUtil';
import { drawSegmentedLine } from './segmentedLine';
import { computeBorderRadius } from './styleMergeUtil';
import { colorMap } from './styleUtil';
import { distance, getPerpendicularVector, scale, vector, vectorAdd, vectorSub } from './vectorUtil';

const BUBBLE_HEIGHT_TOTAL = 23;
const BUBBLE_HEIGHT = 18;
const ARROW_HEIGHT = 5;
const X_PADDING_TOTAL = 10;
const X_PADDING = 5;
const Y_PADDING = 9;
const DEFAULT_ARC_RADIUS = 5;
const DEFAULT_ARC_LINE_WIDTH = 3;

/**
 * 绘制直线或者虚线
 * @param ctx
 * @param start
 * @param end
 * @param color
 * @param lineWidth
 * @param lineDash 可选，传入lineDash，例如[5, 10] 绘制虚线
 */
export function drawLine(ctx, start, end, color, lineWidth, lineDash: Number[] = [], lineDashOffset = 0) {
  drawLines(ctx, [start, end], color, lineWidth, lineDash, lineDashOffset);
}

export function drawLines(ctx, points, color, lineWidth, lineDash: any = null, lineDashOffset = 0) {
  if (!(points?.length > 1)) {
    return;
  }
  // IE9 不支持setLineDash，也不支持let
  if (!ctx.setLineDash && lineDash && lineDash.length > 0) {
    for (let i = 1; i < points.length; i++) {
      const prePoint = points[i - 1];
      const point = points[i];
      drawDashLine(ctx, prePoint, point, color, lineWidth, lineDash);
    }
  } else {
    ctx.save();
    ctx.beginPath();
    if (lineDash && lineDash.length > 0) {
      ctx.setLineDash(lineDash);
    }
    ctx.moveTo(points[0].x, points[0].y);
    for (let i = 1; i < points.length; i++) {
      ctx.lineTo(points[i].x, points[i].y);
    }
    if (color) {
      ctx.strokeStyle = color;
    }
    if (lineWidth) {
      ctx.lineWidth = lineWidth;
    }
    ctx.lineDashOffset = lineDashOffset;
    ctx.stroke();
    ctx.closePath();
    ctx.restore();
  }
}

export function drawDashLine(ctx, start, end, color, lineWidth, dashArray) {
  if (!checkPoint(start) || !checkPoint(end)) {
    return;
  }
  const xOffset = end.x - start.x;
  const yOffset = end.y - start.y;
  const lineWidthTemp = lineWidth || 1;
  const length = Math.sqrt(xOffset * xOffset + yOffset * yOffset);
  if (length <= 0) {
    return;
  }
  const sin = yOffset / length;
  const cos = xOffset / length;
  const dashArrayTemp = dashArray && dashArray.length > 0 ? dashArray : [1];
  let lineLength = 0;
  dashArray.forEach((size) => {
    if (size > 0) {
      lineLength += size;
    }
  });
  lineLength = lineLength || 1;
  const count = Math.floor(length / lineLength) * dashArrayTemp.length;
  let tempX = start.x;
  let tempY = start.y;
  for (let i = 0; i < count; i++) {
    const dashIndex = i % dashArrayTemp.length;
    const span = dashArrayTemp[dashIndex];
    const spanX = span * cos;
    const spanY = span * sin;
    if (i % 2 === 0) {
      ctx.save();
      ctx.beginPath();
      if (color) {
        ctx.strokeStyle = color;
      }
      ctx.lineWidth = lineWidthTemp;
      ctx.moveTo(tempX, tempY);
      ctx.lineTo(tempX + spanX, tempY + spanY);
      ctx.closePath();
      ctx.stroke();
      ctx.restore();
    }
    tempX += spanX;
    tempY += spanY;
  }
  let j = 0;
  while ((end.x - tempX) * (end.x - start.x) + (end.y - tempY) * (end.y - start.y) > 0) {
    const dashIndex = j % dashArrayTemp.length;
    const span = dashArrayTemp[dashIndex];
    const spanX = span * cos;
    const spanY = span * sin;
    const direction = (end.x - tempX - spanX) * (end.x - start.x) + (end.y - tempY - spanY) * (end.y - start.y);
    if (j % 2 === 0) {
      if (direction > 0) {
        // 未超过终点
        ctx.save();
        ctx.beginPath();
        ctx.lineWidth = lineWidthTemp;
        if (color) {
          ctx.fillStyle = color;
        }
        ctx.moveTo(tempX, tempY);
        ctx.lineTo(tempX + spanX, tempY + spanY);
        ctx.closePath();
        ctx.stroke();
        ctx.restore();
      } else if (direction < 0) {
        // 超过终点
        ctx.save();
        ctx.lineWidth = lineWidthTemp;
        if (color) {
          ctx.fillStyle = color;
        }
        ctx.beginPath();
        ctx.moveTo(tempX, tempY);
        ctx.lineTo(end.x, end.y);
        ctx.closePath();
        ctx.stroke();
        ctx.restore();
      }
    }
    tempX += spanX;
    tempY += spanY;
    j += 1;
  }
}

/**
 * 绘制贝塞尔曲线
 * 通过某个端点的前一个点和后一个点求一个向量。
 * 然后求过该端点平行于向量的直线，然后在该直线上取两个点作为贝塞尔曲线控制点。
 * @param ctx
 * @param points
 * @param ctrlPoints
 * @param color
 * @param lineWidth
 */
export function drawBezierCurve(ctx, points, ctrlPoints, color, lineWidth) {
  if (points && points.length > 0 && ctrlPoints && ctrlPoints.length > 0) {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(points[0].x, points[0].y);
    for (let i = 1; i < points.length; i++) {
      const p = points[i];
      const ctrl1 = ctrlPoints[2 * (i - 1) + 1];
      const ctrl2 = ctrlPoints[2 * (i - 1) + 2];
      ctx.bezierCurveTo(ctrl1.x, ctrl1.y, ctrl2.x, ctrl2.y, p.x, p.y);
    }
    if (lineWidth) {
      ctx.lineWidth = lineWidth;
    }
    ctx.strokeStyle = color;
    ctx.stroke();
    ctx.closePath();
    ctx.restore();
  }
}

export function drawLinesByPointInfo(
  ctx,
  pointInfoList: Array<PointInfo>,
  color,
  lineWidth,
  lineDash: any = null,
  validRect: any = null,
  opacity = -1,
  symbol: any = null,
  isVisualMap = false,
  pieces?: any[],
  matrix?: any,
  dimension?: number,
  outOfRangeColor?: string,
  startIndex = 0,
) {
  if (!pointInfoList || pointInfoList.length < 1) {
    return;
  }
  if (pointInfoList.length === 1) {
    const p = getByPath(pointInfoList, [0, 'point']);

    if (checkPoint(p)) {
      ctx.save();
      drawArc(ctx, p.x, p.y, lineWidth, color, color, opacity);
      ctx.restore();
    }
    return;
  }
  ctx.save();
  // 剪切矩形区域
  if (validRect) {
    ctx.beginPath();
    ctx.rect(validRect.x, validRect.y, validRect.width, validRect.height);
    ctx.clip();
  }
  ctx.beginPath();
  if (lineDash) {
    ctx.setLineDash(lineDash);
  }
  ctx.moveTo(pointInfoList[0].point.x, pointInfoList[0].point.y);
  for (let i = 1; i < pointInfoList.length; i++) {
    ctx.lineTo(pointInfoList[i].point.x, pointInfoList[i].point.y);
  }
  // visualMap 分色：对齐 ECharts getVisualGradient —— 整条 polyline 描一次边，
  // stroke 用按像素位置构建的 LinearGradient（替代旧的按点分段 stroke）。
  // 失败（无 pieces/matrix）时回退系列纯色。symbol 绘制能力在 stroke 后保留。
  let strokeStyle = null;
  if (isVisualMap) {
    strokeStyle = buildVisualMapGradient(ctx, pieces, matrix, dimension, color, opacity, outOfRangeColor, startIndex);
  }
  if (!strokeStyle) {
    strokeStyle = resolveStrokeColor(color, opacity);
  }
  if (strokeStyle) {
    ctx.strokeStyle = strokeStyle;
  }
  if (lineWidth) {
    ctx.lineWidth = lineWidth;
  }
  ctx.stroke();
  ctx.restore();

  if (symbol) {
    drawPointSymbols(ctx, pointInfoList, symbol, color);
  }
}

// 绘制折线拐点symbol（master 的 symbolOptions 能力）
function drawPointSymbols(ctx, pointInfoList: Array<PointInfo>, symbol: any, color) {
  for (let i = 0; i < pointInfoList.length; i++) {
    drawArc(ctx, pointInfoList[i].point.x, pointInfoList[i].point.y, symbol.radius || DEFAULT_ARC_RADIUS, symbol.lineColor || color, symbol.color || colorMap.White, 1, symbol.lineWidth || DEFAULT_ARC_LINE_WIDTH);
  }
}

/** 应用整体透明度后的描边色（opacity 为 -1 表示不处理）。 */
function resolveStrokeColor(color, opacity: number) {
  if (!color) return null;
  return opacity !== -1 ? hex2Rgba(color, opacity) : color;
}

// ==================== visualMap 分色：位置型 LinearGradient ====================
/** 对颜色施加整体透明度（opacity 为 -1 或 >=1 均视为不处理）；仅 hex 与 rgb(a) 可精确应用。 */
function applyColorAlpha(color: string, opacity: number): string {
  if (!color || !isNum(opacity) || opacity < 0 || opacity >= 1) return color;
  if (/^#/.test(color)) return hex2Rgba(color, opacity);
  const m = color.match(/^rgba?\(([^)]+)\)$/i);
  if (m) {
    const [r, g, b] = m[1].split(',').map(s => s.trim());
    if (r && g && b) return `rgba(${r}, ${g}, ${b}, ${opacity})`;
  }
  return color;
}

/**
 * 把 pieces 归一化为「按值升序、完整覆盖 (-Inf, +Inf) 的连续区间列表」。
 *  - pieces 之间的空隙 (gap) 与值域两端外侧，均用 outOfRangeColor 补齐
 */
function buildPieceIntervals(pieces: any[], outOfRangeColor: string): Array<[number, number, string]> {
  const raw: Array<[number, number, string]> = [];
  pieces.forEach((p) => {
    if (!p) return;
    const c = p.color || outOfRangeColor;
    if (p.value !== undefined) raw.push([p.value, p.value, c]);
    else raw.push([p.gt ?? p.gte ?? -Infinity, p.lt ?? p.lte ?? Infinity, c]);
  });
  raw.sort((a, b) => a[0] - b[0]);

  const intervals: Array<[number, number, string]> = [];
  let curr = -Infinity;
  raw.forEach(([lo, hi, c]) => {
    if (lo > curr) intervals.push([curr, lo, outOfRangeColor]);
    const start = Math.max(lo, curr);
    if (hi > start) {
      intervals.push([start, hi, c]);
      curr = hi;
    }
  });
  if (curr < Infinity) intervals.push([curr, Infinity, outOfRangeColor]);
  return intervals;
}

/**
 * 构建 visualMap 分色用的位置型 LinearGradient
 * 颜色由「像素坐标」决定：dim=1 值→y 竖向渐变；dim=0 值→x 横向渐变。
 *
 * P1-2：dim=0 时 piece 阈值是「全局数据索引」，但 chartLine 构点用的是从 startIndex 起
 * 递增的局部 cIndex（见 chartLine.ts:650-659 与 hoverBold 的 toPix:939-945）。
 * matrix 的 x 轴输入即 cIndex。因此 x 维要先减 startIndex 再乘 matrix，
 * dataZoom 窗口起点非 0 时渐变边界才能对齐真实数据位置。
 */
function buildVisualMapGradient(
  ctx: CanvasRenderingContext2D,
  pieces: any[],
  matrix: any,
  dimension: number | undefined,
  seriesColor: string,
  opacity: number,
  outOfRangeColor?: string,
  startIndex = 0,
): CanvasGradient | null {
  if (!ctx || !matrix || !pieces?.length) return null;
  const intervals = buildPieceIntervals(pieces, outOfRangeColor || seriesColor);
  if (intervals.length === 0) return null;
  const alpha = (c: string) => applyColorAlpha(c, opacity);

  // 单区间：整条线单色
  if (intervals.length === 1) {
    const isX = dimension === 0;
    const g = isX ? ctx.createLinearGradient(0, 0, 1, 0) : ctx.createLinearGradient(0, 0, 0, 1);
    const c = alpha(intervals[0][2]);
    g.addColorStop(0, c);
    g.addColorStop(1, c);
    return g;
  }

  const isX = dimension === 0;
  const toPixel = (v: number): number | null => {
    if (!isFinite(v)) return null;
    // dim=0：阈值是全局数据索引，先折算成 cIndex（局部）再乘 matrix；dim=1：阈值是数据值，直接乘
    const vLocal = isX ? v - startIndex : v;
    const p = pointMultiplyMatrix(isX ? { x: vLocal, y: 0 } : { x: 0, y: v }, matrix);
    const r = isX ? p?.x : p?.y;
    return isNum(r) ? r : null;
  };

  // 区间 k 与 k+1 之间的边界像素坐标
  const boundaries: Array<{ coord: number; lowColor: string; highColor: string }> = [];
  for (let k = 0; k < intervals.length - 1; k++) {
    const coord = toPixel(intervals[k][1]);
    if (!isNum(coord)) return null;
    boundaries.push({ coord, lowColor: intervals[k][2], highColor: intervals[k + 1][2] });
  }

  // 坐标轴可能反向：用矩阵在该维度的斜率判断「值升序」是否 ≡「像素升序」
  const slope = isX ? matrix?.data?.[0]?.[0] : matrix?.data?.[1]?.[1];
  const ascending = !(isNum(slope) && slope < 0);
  const pixelOrdered = ascending ? boundaries : boundaries.slice().reverse();
  const firstColor = ascending ? intervals[0][2] : intervals[intervals.length - 1][2];
  const lastColor = ascending ? intervals[intervals.length - 1][2] : intervals[0][2];

  // 对齐 ECharts clipColorStops
  const TINY = 10;
  const coords = boundaries.map(b => b.coord);
  const min = Math.min(...coords) - TINY;
  const max = Math.max(...coords) + TINY;
  if (!(max - min > 1e-3)) return null;
  const offsetOf = (c: number) => (c - min) / (max - min);

  const g = isX ? ctx.createLinearGradient(min, 0, max, 0) : ctx.createLinearGradient(0, min, 0, max);
  g.addColorStop(0, alpha(firstColor));
  pixelOrdered.forEach((b) => {
    const off = offsetOf(b.coord);
    g.addColorStop(off, alpha(ascending ? b.lowColor : b.highColor));
    g.addColorStop(off, alpha(ascending ? b.highColor : b.lowColor));
  });
  g.addColorStop(1, alpha(lastColor));
  return g;
}

/**
 * 无效的点将线分段绘制
 * @param ctx
 * @param pointInfoList
 * @param color
 * @param lineWidth
 * @param lineDash
 */
export function drawLinesByPointInfoSkipNull(
  ctx,
  pointInfoList,
  color,
  lineWidth,
  lineDash: any = null,
  connectType,
  matrix,
  validRect,
  opacity,
  symbol,
  isVisualMap = false,
  pieces?: any[],
  dimension?: number,
  outOfRangeColor?: string,
  startIndex = 0,
  segmentLargePaths = false,
) {
  let list: any = [];
  const listArray: any = [];
  for (let i = 0; i < pointInfoList.length; i++) {
    const pointInfo = pointInfoList[i];
    if (get(pointInfo, 'point')) {
      list.push(pointInfo);
    } else {
      if (list.length >= 1) {
        listArray.push(list);
      }
      list = [];
    }
  }
  if (list.length >= 1) {
    listArray.push(list);
    list = [];
  }
  for (let i = 0; i < listArray.length; i++) {
    const list = listArray[i];
    // 是否连接空数据。
    if (connectType === 'connectNulls' && i > 0) {
      const previousList = listArray[i - 1];
      if (list.length > 0 && previousList.length > 0) {
        const newList: any = [];
        newList.push(previousList[previousList.length - 1]);
        newList.push(list[0]);
        drawLinesByPointInfo(ctx, newList, color, lineWidth, lineDash, validRect, opacity, null, isVisualMap, pieces, matrix, dimension, outOfRangeColor, startIndex);
      }
    }
    // 是否自动填充空数据为0
    if (connectType === 'fullNulls' && i > 0) {
      const previousList = listArray[i - 1];
      if (list.length > 0 && previousList.length > 0) {
        const newList: any = [];
        // 开始节点
        const beginPoint = previousList[previousList.length - 1];
        // 结束节点
        const endPoint = list[0];

        // 添加开始节点
        newList.push(beginPoint);
        let countIndex = beginPoint.index;
        // 添加中间补零节点
        const footPoint = pointRound(pointMultiplyMatrix({ x: 1 / 2, y: 0 }, matrix));
        for (let t = 0; t < endPoint.index - beginPoint.index - 1; t++) {
          countIndex = countIndex + 1;
          const nextPoint = pointRound(pointMultiplyMatrix({ x: countIndex, y: 0 }, matrix));
          newList.push({
            index: countIndex,
            point: { x: nextPoint.x, y: footPoint.y },
            xValue: beginPoint.xValue,
            yValue: 0,
          });
        }
        // 添加结束节点
        newList.push(endPoint);
        drawLinesByPointInfo(ctx, newList, color, lineWidth, lineDash, validRect, opacity, symbol, isVisualMap, pieces, matrix, dimension, outOfRangeColor, startIndex);
      }
    }
    if (segmentLargePaths && !lineDash && !symbol && !isVisualMap && typeof color === 'string'
      && drawSegmentedLine(ctx, list, lineWidth, validRect, (points, clip) => {
        drawLinesByPointInfo(ctx, points, color, lineWidth, null, clip, opacity);
      })) continue;
    drawLinesByPointInfo(ctx, list, color, lineWidth, lineDash, validRect, opacity, symbol, isVisualMap, pieces, matrix, dimension, outOfRangeColor, startIndex);
  }
}
/**
 * 绘制阶梯线
 * @param ctx 画布
 * @param pointInfoList 点的集合
 * @param color 颜色
 * @param lineWidth 线宽
 */
export function drawStepLines(ctx, pointInfoList, color, lineWidth, validRect) {
  if (!pointInfoList || pointInfoList.length < 1) {
    return;
  }
  if (pointInfoList.length === 1) {
    const p = getByPath(pointInfoList, [0, 'point']);

    if (checkPoint(p)) {
      ctx.save();
      drawArc(ctx, p.x, p.y, lineWidth, color, color, 1);
      ctx.restore();
    }
    return;
  }
  ctx.save();
  // 剪切矩形区域
  if (validRect) {
    ctx.beginPath();
    ctx.rect(validRect.x, validRect.y, validRect.width, validRect.height);
    ctx.clip();
  }
  ctx.beginPath();
  ctx.moveTo(pointInfoList[0].point.x, pointInfoList[0].point.y);
  for (let i = 1; i < pointInfoList.length; i++) {
    if (pointInfoList.length > 2) {
      ctx.lineTo(pointInfoList[i].point.x, pointInfoList[i - 1].point.y);
    }
    ctx.lineTo(pointInfoList[i].point.x, pointInfoList[i].point.y);
  }
  if (color) {
    ctx.strokeStyle = color;
  }
  if (lineWidth) {
    ctx.lineWidth = lineWidth;
  }
  ctx.stroke();
  ctx.restore();
}

/**
 * 绘制圆点线（用于绘制折线图的markLine等）
 * @param x1
 * @param y1
 * @param x2
 * @param y2
 * @param color 点的颜色
 * @param interval 间隔
 */
export function drawDottedLine(ctx, x1, y1, x2, y2, color, interval) {
  let intervalTemp = interval;
  if (!interval) {
    intervalTemp = 5;
  }
  let isHorizontal = true;
  if (x1 === x2) {
    isHorizontal = false;
  }
  const len = isHorizontal ? x2 - x1 : y2 - y1;
  ctx.moveTo(x1, y1);
  ctx.strokeStyle = color || '#000';
  ctx.fillStyle = color || '#000';
  let progress = 0;
  while (len > progress) {
    progress += intervalTemp;
    if (progress > len) {
      progress = len;
    }
    if (isHorizontal) {
      ctx.moveTo(x1 + progress, y1);
      ctx.arc(x1 + progress, y1, 1, 0, Math.PI * 2, true);
      ctx.fill();
    } else {
      ctx.moveTo(x1, y1 + progress);
      ctx.arc(x1, y1 + progress, 1, 0, Math.PI * 2, true);
      ctx.fill();
    }
  }
}

/**
 * 画圆形
 * @param ctx
 * @param x
 * @param y
 * @param r
 * @param color
 */
export function drawArc(ctx: CanvasRenderingContext2D, x, y, r, color, fillColor, opacity = 1, lineWidth?) {
  ctx.save();
  ctx.beginPath();
  if (color) {
    ctx.strokeStyle = color;
  }
  const oldOpacity = ctx.globalAlpha;
  if (!isNil(opacity)) {
    ctx.globalAlpha = opacity;
  }
  if (fillColor) {
    ctx.fillStyle = fillColor;
  }
  if (lineWidth) {
    ctx.lineWidth  = lineWidth;
  }
  ctx.arc(x, y, r, 0, 2 * Math.PI);
  ctx.closePath();
  if (fillColor) {
    ctx.fill();
  }
  if (color) {
    ctx.stroke();
  }
  ctx.globalAlpha = oldOpacity;
  ctx.restore();
}

/**
 * 三角形
 * @param x
 * @param y
 * @param r 三角形大小（边长）
 * @param direction 朝向，默认向右边。可选：'left' | 'right' | 'top' | 'bottom'
 */
export function getTrianglePoints(param: {
  x: number; y: number; r: number; direction: Direction;
}): PrimitivePoint[] {
  const { x, y, r, direction } = param;
  let path = [];
  switch (direction) {
    // 箭头向左
    case Direction.LEFT:
      path = [
        { x: x + r, y: y - r },
        { x, y },
        { x: x + r, y: r + y },
      ];
      break;
    // 箭头向右
    case Direction.RIGHT:
      path = [
        { x: x - r, y: y - r },
        { x, y },
        { x: x - r, y: r + y },
      ];
      break;
    // 箭头向上
    case Direction.TOP:
      path = [
        { x, y },
        { x: x + r, y: y + r },
        { x: x - r, y: y + r },
      ];
      break;
    // 箭头向下
    case Direction.BOTTOM:
      path = [
        { x: x - r, y: y - r },
        { x: r + x, y: y - r },
        { x, y },
      ];
      break;
  }
  return path;
}

/**
 * 画三角形
 * @param ctx
 * @param x
 * @param y
 * @param r 三角形大小（边长）
 * @param direction 朝向，默认向右边。可选：'left' | 'right' | 'top' | 'bottom'
 * @param color
 */
export function drawTriangle(ctx: CanvasRenderingContext2D, {
  x, y, r, direction = Direction.RIGHT, color, fillColor, opacity = 1,
}: {
  x: number;
  y: number;
  r: number;
  direction?: Direction;
  color: string;
  fillColor: string;
  opacity?: number;
}) {
  ctx.save();
  if (color) {
    ctx.strokeStyle = color;
  }
  const oldOpacity = ctx.globalAlpha;
  if (!isNil(opacity)) {
    ctx.globalAlpha = opacity;
  }
  if (fillColor) {
    ctx.fillStyle = fillColor;
  }
  // 绘制三角形，这里要区分三角形朝向，四个方向的逻辑，并添加默认值逻辑
  const points = getTrianglePoints({
    x, y, r, direction,
  });
  buildPath(ctx, points, true, true);
  if (fillColor) {
    ctx.fill();
  }
  if (color) {
    ctx.stroke();
  }
  ctx.globalAlpha = oldOpacity;
  ctx.restore();
}

const heightMap = {};
let textDiv;

function createMeasureTextDiv() {
  const hideDiv = document.createElement('div');
  hideDiv.style.height = '0px';
  hideDiv.style.width = '0px';
  hideDiv.style.overflow = 'hidden';
  hideDiv.style.padding = '0 0';
  hideDiv.style.margin = '0 0';
  hideDiv.style.border = '0px';
  const textDiv = document.createElement('div');
  document.body.appendChild(hideDiv);
  hideDiv.appendChild(textDiv);
  textDiv.style.display = 'block';
  return textDiv;
}

export function createShadowContainer(id: any = undefined) {
  const container = document.createElement('div');
  if (id) {
    container.setAttribute('id', id);
  }
  container.style.cssText = 'width:1px!important;height:0px!important;position:absolute!important;top:-9999px!important;left:-9999px!important;';
  return container;
}

export function getFontHeight(font: string) {
  if (heightMap[font]) {
    return heightMap[font];
  }
  if (!textDiv || !document.body.contains(textDiv)) {
    textDiv = createMeasureTextDiv();
  }
  textDiv.innerText = 'Y';
  let newFont = font;
  if (typeof font === 'string') {
    if (/^(\s*\d*\.?\d*)px\s*$/.test(font)) {
      // font miss font-family
      newFont = `${font} "default"`;
    }
  }
  textDiv.style.font = newFont;
  const heightStr = window.getComputedStyle(textDiv).height || '';
  const height = parseInt(heightStr, 10);
  heightMap[font] = height;
  if (font !== newFont) {
    heightMap[newFont] = height;
  }
  return height;
}

export function drawRect(
  ctx,
  x,
  y,
  width,
  height,
  strokeStyle: any = undefined,
  fillStyle: any = undefined,
  alpha = undefined as any,
  shadowStyle: any = {},
  validRect = undefined as any,
) {
  ctx.save();
  // 剪切矩形区域
  if (validRect) {
    ctx.beginPath();
    ctx.rect(validRect.x, validRect.y, validRect.width, validRect.height);
    ctx.clip();
  }
  ctx.beginPath();
  ctx.rect(x, y, width, height);
  ctx.closePath();
  if (alpha) {
    ctx.globalAlpha = alpha;
  }
  if (shadowStyle.shadowColor) {
    ctx.shadowColor = shadowStyle.shadowColor;
  }
  if (shadowStyle.shadowBlur) {
    ctx.shadowBlur = shadowStyle.shadowBlur;
  }
  if (shadowStyle.shadowOffsetX) {
    ctx.shadowOffsetX = shadowStyle.shadowOffsetX;
  }
  if (shadowStyle.shadowOffsetY) {
    ctx.shadowOffsetY = shadowStyle.shadowOffsetY;
  }

  if (fillStyle) {
    ctx.fillStyle = fillStyle;
    ctx.fill();
  }
  if (strokeStyle && width > 0) {
    ctx.strokeStyle = strokeStyle;
    ctx.stroke();
  }
  ctx.restore();
}
/** 该方法用来绘制一个有填充色的圆角矩形
 *@param cxt:canvas的上下文环境
 *@param x:左上角x轴坐标
 *@param y:左上角y轴坐标
 *@param width:矩形的宽度
 *@param height:矩形的高度
 *@param radius:圆的半径
 *@param fillColor:填充颜色
 **/
export function fillRoundRect(ctx, x, y, width, height, radius, /* optional*/ fillColor, validRect = undefined as any) {
  // 圆的直径必然要小于矩形的宽高
  if (2 * radius > width || 2 * radius > height) {
    return false;
  }

  ctx.save();
  // 剪切矩形区域
  if (validRect) {
    ctx.beginPath();
    ctx.rect(validRect.x, validRect.y, validRect.width, validRect.height);
    ctx.clip();
  }
  ctx.translate(x, y);
  // 绘制圆角矩形的各个边
  drawRoundRectPath(ctx, width, height, radius);
  ctx.fillStyle = fillColor || '#000'; // 若是给定了值就用给定的值否则给予默认值
  ctx.fill();
  ctx.restore();
}

/** 该方法用来绘制圆角矩形
 *@param cxt:canvas的上下文环境
 *@param x:左上角x轴坐标
 *@param y:左上角y轴坐标
 *@param width:矩形的宽度
 *@param height:矩形的高度
 *@param radius:圆的半径
 *@param lineWidth:线条粗细
 *@param strokeColor:线条颜色
 **/
export function strokeRoundRect(cxt, x, y, width, height, radius, lineWidth, strokeColor, lineDash = null) {
  // 圆的直径必然要小于矩形的宽高
  if (2 * radius > width || 2 * radius > height) {
    return false;
  }

  cxt.save();
  cxt.translate(x, y);
  // 绘制圆角矩形的各个边
  if (lineDash) {
    cxt.setLineDash(lineDash);
  }
  drawRoundRectPath(cxt, width, height, radius);
  // eslint-disable-next-line no-param-reassign
  cxt.lineWidth = lineWidth || 2; // 若是给定了值就用给定的值否则给予默认值2
  // eslint-disable-next-line no-param-reassign
  cxt.strokeStyle = strokeColor || '#000';
  cxt.stroke();
  cxt.restore();
}

function drawRoundRectPath(cxt, width, height, radius) {
  cxt.beginPath(0);
  // 从右下角顺时针绘制，弧度从0到1/2PI
  cxt.arc(width - radius, height - radius, radius, 0, Math.PI / 2);

  // 矩形下边线
  cxt.lineTo(radius, height);

  // 左下角圆弧，弧度从1/2PI到PI
  cxt.arc(radius, height - radius, radius, Math.PI / 2, Math.PI);

  // 矩形左边线
  cxt.lineTo(0, radius);

  // 左上角圆弧，弧度从PI到3/2PI
  cxt.arc(radius, radius, radius, Math.PI, (Math.PI * 3) / 2);

  // 上边线
  cxt.lineTo(width - radius, 0);

  // 右上角圆弧
  cxt.arc(width - radius, radius, radius, (Math.PI * 3) / 2, Math.PI * 2);

  // 右边线
  cxt.lineTo(width, height - radius);
  cxt.closePath();
}

export function drawText(ctx, str, x, y, color, font = '12px sans-serif', textAlign = 'start', textBaseline = 'top', { needRotate = false, rotateAngle = 0, textDistance = 0 } = {}) {
  ctx.save();
  const oldFont = ctx.font;
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = textAlign;
  ctx.textBaseline = textBaseline;
  ctx.font = oldFont;

  if (needRotate) {
    const offsetX = Math.cos(rotateAngle) * textDistance;
    const offsetY = Math.sin(rotateAngle) * textDistance;
    ctx.translate(x + offsetX, y + offsetY);
    ctx.rotate(rotateAngle);
    ctx.textAlign = 'left';
    ctx.fillText(str, 0, 0);
  } else {
    ctx.fillText(str, x, y);
  }

  ctx.restore();
}

/**
 * 遇到\n换行
 * @param ctx
 * @param str
 * @param x
 * @param y
 * @param color
 * @param font
 * @param textAlign
 * @param textBaseline
 * @param textStyle
 */
export function drawTextMultiLine(
  ctx,
  str,
  x,
  y,
  color,
  font = '12px sans-serif',
  textAlign = 'start',
  textBaseline = 'top',
  textStyle = null,
  ignoreSplit,
  lineHeight = null,
) {
  let array: any = [];
  if (typeof str === 'number') {
    array = [`${str}`];
  } else if (typeof str === 'string') {
    if (ignoreSplit) {
      array = [str];
    } else {
      array = str.split('\n');
    }
  } else {
    return;
  }
  const hasTextBorder = textStyle
    && textStyle.textBorderWidth > 0
    && textStyle.textBorderColor;
  const hasTextShadow = textStyle
    && textStyle.textShadowBlur > 0
    && textStyle.textShadowColor;
  const fontHeight = getFontHeight(font);
  // 使用自定义行间距或默认字体高度（对齐 v2 b7b10cb1）
  const actualLineHeight = lineHeight != null ? convertToNum(lineHeight, fontHeight) : fontHeight;
  let maxWidth = 0;
  const widthArray = [];
  quicklyForEach(array, (label) => {
    const w = convertToNum(getTextWidth(label, font), 0);
    maxWidth = getMax(w, maxWidth);
    widthArray.push(w);
  });
  ctx.save();
  const oldFont = ctx.font;
  ctx.font = font;
  if (hasTextBorder) {
    const {
      textBorderColor,
      textBorderWidth,
      textBorderType = 'solid',
      textShadowColor = 'transparent',
      textShadowBlur = 0,
      textShadowOffsetX = 0,
      textShadowOffsetY = 0,
    } = textStyle;
    ctx.strokeStyle = textBorderColor;
    ctx.lineWidth = textBorderWidth;
    ctx.lineJoin = 'miter';
    // see: https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API/Tutorial/Applying_styles_and_colors#a_demo_of_the_miterlimit_property
    ctx.miterLimit = 2;
    ctx.shadowColor = textShadowColor;
    ctx.shadowBlur = textShadowBlur;
    ctx.shadowOffsetX = textShadowOffsetX;
    ctx.shadowOffsetY = textShadowOffsetY;
    let dashedArr: number[];
    if (Array.isArray(textBorderType)) {
      dashedArr = [...textBorderType];
    } else if (
      textBorderType === TEXT_BORDER_TYPE.DASHED
      || textBorderType === TEXT_BORDER_TYPE.DOTTED
    ) {
      dashedArr = DASH_CONFIG[textBorderType];
    }
    if (dashedArr) ctx.setLineDash(dashedArr);
  }
  if (hasTextShadow) {
    const {
      textShadowColor = 'transparent',
      textShadowBlur = 0,
      textShadowOffsetX = 0,
      textShadowOffsetY = 0,
    } = textStyle;
    ctx.shadowColor = textShadowColor;
    ctx.shadowBlur = textShadowBlur;
    ctx.shadowOffsetX = textShadowOffsetX;
    ctx.shadowOffsetY = textShadowOffsetY;
  }
  ctx.fillStyle = color;
  ctx.textAlign = textAlign;
  ctx.textBaseline = textBaseline;
  quicklyForEach(array, (element, i) => {
    const pos = {
      x,
      y: y + actualLineHeight * i,
    };
    if (textAlign === 'start' && array.length > 1) {
      // 左对齐时，且多行居中
      pos.x = x + ((maxWidth - widthArray[i]) / 2);
    }
    if (hasTextBorder) ctx.strokeText(element, pos.x, pos.y);
    ctx.fillText(element, pos.x, pos.y);
  });
  ctx.font = oldFont;
  ctx.restore();
}

export function drawTextMultiLineVerticalMiddle(
  ctx, str, x, y, color, font = '12px sans-serif',
  textBorder, ignoreSplit = false, lineHeight = null,
) {
  const height = getFontHeight(font);
  drawTextMultiLine(ctx, str, x, y + height / 2, color, font, 'start', 'middle', textBorder, ignoreSplit, lineHeight);
}


function drawOnePoint(ctx, p: PrimitivePoint, color, lineWidth, opacity) {
  if (checkPoint(p)) {
    ctx.save();
    drawArc(ctx, p.x, p.y, lineWidth, null, color, opacity);
    ctx.restore();
  }
}

/**
 * 绘制贝塞尔曲线
 * 通过某个端点的前一个点和后一个点求一个向量。
 * 然后求过该端点平行于向量的直线，然后在该直线上取两个点作为贝塞尔曲线控制点。
 * 要求pointInfoList[i].point != null
 * @param ctx
 * @param pointInfoList
 * @param ctrlPoints
 * @param color
 * @param lineWidth
 */
export function drawBezierCurveByPointInfo(ctx, pointInfoList, ctrlPoints, color, lineWidth, lineDash, validRect, opacity, symbol, isVisualMap = false, pieces?: any[], matrix?: any, dimension?: number, outOfRangeColor?: string, startIndex = 0) {
  const pointInfoLength = getByPath(pointInfoList, ['length']);
  const ctrlLength = getByPath(ctrlPoints, ['length']);
  if (pointInfoLength === 1) {
    // 没有线， 画点
    const p = getByPath(pointInfoList, [0, 'point']);
    drawOnePoint(ctx, p, color, lineWidth, opacity);
    return;
  }

  if (pointInfoLength > 1 && ctrlLength > 0) {
    ctx.save();
    // 剪切矩形区域
    if (validRect) {
      ctx.beginPath();
      ctx.rect(validRect.x, validRect.y, validRect.width, validRect.height);
      ctx.clip();
    }
    ctx.beginPath();
    ctx.moveTo(pointInfoList[0].point.x, pointInfoList[0].point.y);
    for (let i = 1; i < pointInfoList.length; i++) {
      const p = pointInfoList[i].point;
      if (p) {
        const ctrl1 = ctrlPoints[2 * (i - 1) + 0];
        const ctrl2 = ctrlPoints[2 * (i - 1) + 1];
        ctx.bezierCurveTo(ctrl1.x, ctrl1.y, ctrl2.x, ctrl2.y, p.x, p.y);
      }
    }
    if (lineWidth) {
      ctx.lineWidth = lineWidth;
    }
    if (lineDash) {
      ctx.setLineDash(lineDash);
    }
    // visualMap 分色：整条贝塞尔描一次边，stroke 用位置型 LinearGradient（与折线同一套算法）；
    // 失败时回退系列纯色。symbol 绘制能力保留。
    let strokeStyle = null;
    if (isVisualMap) {
      strokeStyle = buildVisualMapGradient(ctx, pieces, matrix, dimension, color, opacity, outOfRangeColor, startIndex);
    }
    if (!strokeStyle) {
      strokeStyle = resolveStrokeColor(color, opacity);
    }
    if (strokeStyle) {
      ctx.strokeStyle = strokeStyle;
    }
    ctx.stroke();
    ctx.closePath();
    ctx.restore();

    if (symbol) {
      drawPointSymbols(ctx, pointInfoList, symbol, color);
    }
  }
}

// 根据为null的点分割为多条线
export function splitPointInfoAndCtrlPoint(pointInfoList, ctrlPoints) {
  // point为null的点将分割曲线
  const pListArray: any = [];
  const cListArray: any = [];
  if (pointInfoList.length >= 1) {
    let pList: any = [];
    let cList: any = [];
    let last = get(pointInfoList[0], 'point');
    if (last) {
      pList.push(pointInfoList[0]);
    }
    for (let i = 1; i < pointInfoList.length; i++) {
      const pointInfo = pointInfoList[i];
      if (equal(pointInfo.point, null)) {
        // point等于null是分割点
        if (pList.length >= 1) {
          // 独立成一条线
          pListArray.push(pList);
          if (ctrlPoints) {
            cListArray.push(cList);
          }
        }
        cList = [];
        pList = [];
      } else {
        if (last && ctrlPoints) {
          // 不是子曲线的第一个点，加控制点
          cList.push(ctrlPoints[2 * (i - 1)]);
          cList.push(ctrlPoints[2 * (i - 1) + 1]);
        }
        pList.push(pointInfo);
      }
      last = pointInfo.point;
    }

    if (pList.length >= 1) {
      pListArray.push(pList);
      if (ctrlPoints) {
        cListArray.push(cList);
      }
      cList = [];
      pList = [];
    }
  }
  return { pointInfoListArray: pListArray, controlPointsArray: cListArray };
}

export function splitPointAndCtrlPoint(points, ctrlPoints) {
  // point为null的点将分割曲线
  const pListArray: any = [];
  const cListArray: any = [];
  if (points.length >= 2) {
    let pList: any = [];
    let cList: any = [];
    let last = points[0];
    if (last) {
      pList.push(points[0]);
    }
    for (let i = 1; i < points.length; i++) {
      const point = points[i];
      if (equal(point, null)) {
        // point等于null是分割点
        if (pList.length >= 2) {
          // 独立成一条线
          pListArray.push(pList);
          if (ctrlPoints) {
            cListArray.push(cList);
          }
        }
        cList = [];
        pList = [];
      } else {
        if (last && ctrlPoints) {
          // 不是子曲线的第一个点，加控制点
          cList.push(ctrlPoints[2 * (i - 1)]);
          cList.push(ctrlPoints[2 * (i - 1) + 1]);
        }
        pList.push(point);
      }
      last = point;
    }

    if (pList.length >= 2) {
      pListArray.push(pList);
      if (ctrlPoints) {
        cListArray.push(cList);
      }
      cList = [];
      pList = [];
    }
  }
  return { pointListArray: pListArray, controlPointsArray: cListArray };
}

export function drawBezierCurveByPointInfoSkipNull(
  ctx,
  pointInfoList,
  ctrlPoints,
  color,
  lineWidth,
  lineDash,
  connectType,
  matrix,
  validRect,
  opacity,
  symbol,
  isVisualMap = false,
  pieces?: any[],
  dimension?: number,
  outOfRangeColor?: string,
  startIndex = 0,
) {
  const result = splitPointInfoAndCtrlPoint(pointInfoList, ctrlPoints);
  const pListArray = result.pointInfoListArray;
  const cListArray = result.controlPointsArray;

  for (let i = 0; i < pListArray.length; i++) {
    drawBezierCurveByPointInfo(ctx, pListArray[i], cListArray[i], color, lineWidth, lineDash, validRect, opacity, symbol, isVisualMap, pieces, matrix, dimension, outOfRangeColor, startIndex);
    // 以下是对空值的特使处理
    const list = pListArray[i];
    // 是否连接空数据。
    if (connectType === 'connectNulls' && i > 0) {
      const previousList = pListArray[i - 1];
      if (list.length > 0 && previousList.length > 0) {
        const newList: any = [];
        newList.push(previousList[previousList.length - 1]);
        newList.push(list[0]);
        drawLinesByPointInfo(ctx, newList, color, lineWidth, lineDash, validRect, opacity, null, isVisualMap, pieces, matrix, dimension, outOfRangeColor, startIndex);
      }
    }
    // 是否自动填充空数据为0
    if (connectType === 'fullNulls' && i > 0) {
      const previousList = pListArray[i - 1];
      if (list.length > 0 && previousList.length > 0) {
        const newList: any = [];
        // 开始节点
        const beginPoint = previousList[previousList.length - 1];
        // 结束节点
        const endPoint = list[0];

        // 添加开始节点
        newList.push(beginPoint);
        let countIndex = beginPoint.index;
        // 添加中间补零节点
        const footPoint = pointRound(pointMultiplyMatrix({ x: 1 / 2, y: 0 }, matrix));
        for (let t = 0; t < endPoint.index - beginPoint.index - 1; t++) {
          countIndex = countIndex + 1;
          const nextPoint = pointRound(pointMultiplyMatrix({ x: countIndex, y: 0 }, matrix));
          newList.push({
            index: countIndex,
            point: { x: nextPoint.x, y: footPoint.y },
            xValue: beginPoint.xValue,
            yValue: 0,
          });
        }
        // 添加结束节点
        newList.push(endPoint);
        drawLinesByPointInfo(ctx, newList, color, lineWidth, lineDash, validRect, opacity, symbol, isVisualMap, pieces, matrix, dimension, outOfRangeColor, startIndex);
      }
    }
  }
}

export function calculateRect(points): Rect | undefined {
  if (!points || points.length < 1) {
    return null as any;
  }
  let xMax;
  let yMax;
  let xMin;
  let yMin;
  points.forEach((point) => {
    if (point && !equal(point.x, null) && !equal(point.y, null)) {
      if (equal(xMax, null)) {
        xMax = point.x;
      } else {
        if (point.x > xMax) {
          xMax = point.x;
        }
      }
      if (equal(xMin, null)) {
        xMin = point.x;
      } else {
        if (point.x < xMin) {
          xMin = point.x;
        }
      }

      if (equal(yMax, null)) {
        yMax = point.y;
      } else {
        if (point.y > yMax) {
          yMax = point.y;
        }
      }

      if (equal(yMin, null)) {
        yMin = point.y;
      } else {
        if (point.y < yMin) {
          yMin = point.y;
        }
      }
    }
  });
  if (!equal(xMax, null)) {
    return { x: xMin, y: yMin, width: xMax - xMin, height: yMax - yMin };
  }
}

export function extendRect(pointOrRect, widthForAdded, heightForAdded) {
  if (pointOrRect && !equal(pointOrRect.x, null) && !equal(pointOrRect.y, null)) {
    const tempRect = assign({}, pointOrRect);
    if (equal(tempRect.width, null)) {
      tempRect.width = 0;
    }

    if (equal(tempRect.height, null)) {
      tempRect.height = 0;
    }
    return {
      x: tempRect.x - widthForAdded,
      y: tempRect.y - heightForAdded,
      width: tempRect.width + 2 * widthForAdded,
      height: tempRect.height + 2 * heightForAdded,
    };
  }
}
// 两个点之外的控制点 smoothFactor 0.3 光滑的程度，数字太大可能失真
export function calculateControlPoints(inputPoints, smoothFactor, rect: any = undefined) {
  const smoothFactorTemp = smoothFactor || 0.1;
  const ctrlPoints: any = [];
  if (inputPoints && inputPoints.length > 0) {
    const points = inputPoints.concat();
    // 先push，计算完后再pop
    points.push(points[points.length - 1]);
    // 先unshift，计算完后在shift
    points.unshift(points[0]);
    const len = points.length - 1;
    // ctrlPoints = new Array(len * 2);
    for (let i = 1; i < len; i++) {
      let ctrlPoint1: any = null;
      let ctrlPoint2: any = null;
      const point = points[i];
      // 如果前一个点是空，把自己当前一个点
      const prePoint = points[i - 1] || point;
      // 如果后一个点是空，把自己当后一个点
      const nextPoint = points[i + 1] || point;
      if (!equal(prePoint, null) && !equal(nextPoint, null) && !equal(point, null)) {
        // 跳过空值point，
        const v = vector(prePoint, nextPoint);
        const length1 = distance(point, prePoint);
        const length2 = distance(point, nextPoint);
        const percent1 = (smoothFactorTemp * length1) / (length1 + length2);
        const percent2 = (smoothFactorTemp * length2) / (length1 + length2);
        ctrlPoint1 = vectorSub(point, scale(v, percent1));
        ctrlPoint2 = vectorSub(point, scale(v, -percent2));
      }
      // 如果point是空值，相应的控制点也是空值

      if (rect) {
        if (ctrlPoint1 && !isInRect(rect, ctrlPoint1.x, ctrlPoint1.y)) {
          // 超出rect范围
          ctrlPoint1 = { x: point.x, y: point.y };
        }
        if (ctrlPoint2 && !isInRect(rect, ctrlPoint2.x, ctrlPoint2.y)) {
          // 超出rect范围
          ctrlPoint2 = { x: point.x, y: point.y };
        }
      }
      ctrlPoints.push(ctrlPoint1);
      ctrlPoints.push(ctrlPoint2);
      // let ind = (i - 1) *2;
      // ctrlPoints[ind] = ctrlPoint1;
      // ctrlPoints[ind+1] = ctrlPoint2;
    }
  }
  ctrlPoints.shift();
  ctrlPoints.pop();
  quicklyForEach(inputPoints, (item, i) => {
    // 没有为第一个点计算控制点，索引从1开始
    const prev = inputPoints[i - 1];
    const p = item;
    const limitedRect = calculateRect([prev, p]);
    const firstCtrlPointIndex = 2 * (i - 1);
    const firstCtrl1 = ctrlPoints[firstCtrlPointIndex];
    const secondCtrl2 = ctrlPoints[firstCtrlPointIndex + 1];
    // 将bazier曲线控制点现在两个点形成的包围矩形内，防止曲线的点超过值的范围
    ctrlPoints[firstCtrlPointIndex] = limitPointInRect(limitedRect, firstCtrl1);
    ctrlPoints[firstCtrlPointIndex + 1] = limitPointInRect(limitedRect, secondCtrl2);
  });

  return ctrlPoints;
}

let shadowCanvas;
let shadowCanvasContainer;

function getShadowCanvas(width = 100, height = 100) {
  if (!document.body.contains(shadowCanvasContainer)) {
    shadowCanvasContainer = createShadowContainer();
    document.body.appendChild(shadowCanvasContainer);
  }
  if (shadowCanvasContainer.contains(shadowCanvas) !== true) {
    shadowCanvas = document.createElement('canvas');
    // shadowCanvas.style.border = '1px solid red';
    setCanvasSize(shadowCanvas, width, height);
    const id = uuid();
    shadowCanvas.setAttribute('id', id);
    shadowCanvasContainer.appendChild(shadowCanvas);
  }
  const rect = (shadowCanvas as HTMLElement).getBoundingClientRect();
  if (rect.width < width || rect.height < height) {
    setCanvasSize(shadowCanvas, getMax(width, rect.width), getMax(height, rect.height));
  }
  return shadowCanvas;
}

export function getTextWidth(str, font, context: any = undefined) {
  let ctx: CanvasRenderingContext2D = context;
  if (!context) {
    if (!document.body.contains(shadowCanvas)) {
      if (!document.body.contains(shadowCanvasContainer)) {
        shadowCanvasContainer = createShadowContainer();
        document.body.appendChild(shadowCanvasContainer);
      }
      shadowCanvas = document.createElement('canvas');
      shadowCanvasContainer.appendChild(shadowCanvas);
    }
    ctx = shadowCanvas.getContext('2d');
  }
  if (!equal(str, null) && ctx) {
    const tempFont = ctx.font;
    ctx.font = font;
    const { width } = ctx.measureText(str);
    ctx.font = tempFont;
    return width;
  }
  return 0;
}

export function clearShadowContainer() {
  if (document.body.contains(shadowCanvasContainer)) {
    document.body.removeChild(shadowCanvasContainer);
    shadowCanvasContainer = null;
  }
}

/**
 * 判断某个点，是否与rect相交
 * @param rect
 * @param x
 * @param y
 */
export function isInRect(rect, x, y, strict = false) {
  if (strict) {
    return rect && x > rect.x && y > rect.y && x < rect.x + rect.width && y < rect.y + rect.height;
  }
  if (rect && x >= rect.x && y >= rect.y && x <= rect.x + rect.width && y <= rect.y + rect.height) {
    return true;
  }
  return false;
}

export function mergeRect(rect1, rect2) {
  if (!validateRect(rect1)) {
    return validateRect(rect2) ? rect2 : undefined;
  }
  if (!validateRect(rect2)) {
    return rect1;
  }
  const x = Math.min(rect1.x, rect2.x);
  const y = Math.min(rect1.y, rect2.y);
  const width = Math.max(rect1.x + rect1.width - x, rect2.x + rect2.width - x);
  const height = Math.max(rect1.y + rect1.height - y, rect2.y + rect2.height - y);
  return { x, y, width, height };
}

export function validateRect(rect) {
  return rect && isNum(rect.x) && isNum(rect.y) && isNum(rect.width) && isNum(rect.height);
}

/**
 * 判断两个数据矩形rect是否相交
 * @param fromRect1
 * @param toRect
 */
export function isIntersect(fromRect, toRect) {
  if (!validateRect(fromRect) || !validateRect(toRect)) {
    return false;
  }
  const width1 = fromRect.width;
  const height1 = fromRect.height;
  const width2 = toRect.width;
  const height2 = toRect.height;

  const x1 = fromRect.x;
  const y1 = fromRect.y;
  const x2 = toRect.x;
  const y2 = toRect.y;

  const right1 = x1 + width1;
  const bottom1 = y1 + height1;
  const right2 = x2 + width2;
  const bottom2 = y2 + height2;
  // 通过取反的逻辑，得到相交的逻辑
  return x1 < right2 && y1 < bottom2 && x2 < right1 && y2 < bottom1;
}

/**
 * 在水平或垂直单一方向，两个rect是否相交
 * @param fromRect
 * @param toRect
 * @param isVertical
 * @returns
 */
export function isIntersetByDirection(fromRect: Rect, toRect: Rect, isVertical: boolean): boolean {
  if (validateRect(fromRect) && validateRect(toRect)) {
    let p1;
    let p2;
    let p3;
    let p4;
    if (isVertical) {
      p1 = { x: fromRect.x, y: fromRect.y };
      p2 = { x: fromRect.x, y: fromRect.y + fromRect.height };
      p3 = { x: toRect.x, y: toRect.y };
      p4 = { x: toRect.x, y: toRect.y + toRect.height };
    } else {
      p1 = { x: fromRect.x, y: fromRect.y };
      p2 = { x: fromRect.x + fromRect.width, y: fromRect.y };
      p3 = { x: toRect.x, y: toRect.y };
      p4 = { x: toRect.x + toRect.width, y: toRect.y };
    }
    const tempRect = calculateRect([p1, p2, p3, p4]);
    if (isVertical) {
      return tempRect?.height <= fromRect.height + toRect.height;
    }
    return tempRect?.width < fromRect.width + toRect.width;
  }
  return false;
}

/**
 * 获取字符串长宽，遇到\n会当做换行处理
 * @param str
 * @param font
 */
export function getTextSize(str, font, notSplit = false) {
  let maxWidth = 0;
  let height = 0;
  if (!equal(str, null)) {
    const fontHeight = getFontHeight(font);
    let array: any = [];
    const type = typeof str;
    if (type === 'string') {
      if (notSplit) {
        array = [str];
      } else {
        array = str.split('\n');
      }
    } else if (type === 'number') {
      array.push(str);
    }
    array.forEach((text) => {
      const width = getTextWidth(text, font);
      maxWidth = maxWidth < width ? width : maxWidth;
      height += fontHeight;
    });
  }
  return { width: maxWidth, height };
}

/**
 * 圆角矩形
 * @param ctx
 * @param x
 * @param y
 * @param width
 * @param height
 * @param r
 */
export function roundRectPath(ctx, x, y, width, height, radius: number | {
  [BORDER_TOP_LEFT_RADIUS_STR]: number,
  [BORDER_TOP_RIGHT_RADIUS_STR]: number,
  [BORDER_BOTTOM_RIGHT_RADIUS_STR]: number,
  [BORDER_BOTTOM_LEFT_RADIUS_STR]: number,
}, lineWidth = 1) {
  const radiusMap = computeBorderRadius(radius, { width, height });
  const tr = radiusMap.borderTopRightRadius;
  const br = radiusMap.borderBottomRightRadius;
  const bl = radiusMap.borderBottomLeftRadius;
  const tl = radiusMap.borderTopLeftRadius;
  ctx.beginPath();
  ctx.lineWidth = lineWidth;
  ctx.moveTo(x + tr, y);
  ctx.lineTo(x + width - tr, y);
  // 右上角1/4圆
  ctx.arc(x + width - tr, y + tr, tr, (Math.PI * 3) / 2, 0);
  ctx.lineTo(x + width, y + height - br);
  // 右下角1/4圆
  ctx.arc(x + width - br, y + height - br, br, 0, Math.PI / 2);
  ctx.lineTo(x + bl, y + height);
  // 左下角1/4圆
  ctx.arc(x + bl, y + height - bl, bl, Math.PI / 2, Math.PI);
  ctx.lineTo(x, y + tl);
  // 左上角1/4圆
  ctx.arc(x + tl, y + tl, tl, Math.PI, (Math.PI * 3) / 2);
  ctx.closePath();
}

export function getPolygonPath(ctx, points) {
  ctx.beginPath();
  if (points.length > 0) {
    if (checkPoint(points[0])) {
      ctx.moveTo(points[0].x, points[0].y);
    }
    for (let i = 1; i < points.length; i++) {
      const point = points[i];
      if (checkPoint(point)) {
        ctx.lineTo(point.x, point.y);
      }
    }
  }
  ctx.closePath();
}

/**
 * 绘制扇形
 * @param ctx
 * @param x
 * @param y
 * @param r
 * @param angle1
 * @param angle2
 * @param color
 */
export function drawSector(ctx, x, y, r, angle1, angle2, color) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.arc(x, y, r, (angle1 * Math.PI) / 180, (angle2 * Math.PI) / 180, false);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/**
 * 画环
 * @param ctx
 * @param x
 * @param y
 * @param rArray [radius1, radius2]
 * @param sAngle 开始角度
 * @param eAngle 结束角度
 * @param fillColor
 * @param counterclockwise 是逆时针
 */
export function drawSectorExt(
  ctx,
  x,
  y,
  rArray,
  sAngle,
  eAngle,
  fillColor,
  counterclockwise,
  borderWidth = 0,
  borderColor = '',
  borderRadius = 0,
) {
  let r1 = 0;
  let r2 = 0;
  if (rArray instanceof Array) {
    const [radius1, radius2] = rArray;
    if (rArray.length === 1) {
      r1 = radius1;
      r2 = radius1;
    } else if (rArray.length >= 2) {
      r1 = radius1;
      r2 = radius2;
    }
  } else {
    r1 = rArray;
    r2 = rArray;
  }
  ctx.save();
  ctx.strokeStyle = fillColor;
  ctx.fillStyle = fillColor;
  ctx.beginPath();
  const noInnerRadius = r1 === r2 || equal(r1, null);

  const { limitedOuterCornerRadiusMax,
    outerCornerRadius1,
    outerCornerRadius2,
    xirs, yirs, xrs, yrs, xre, yre, xire, yire,
    outerCornerRadiusMax,
    limitedInnerCornerRadiusMax,
    innerCornerRadius1,
    innerCornerRadius2,
    innerCornerRadiusMax,
  } = buildSectorParam(r2, sAngle, r1, eAngle, borderRadius);
  if (noInnerRadius) {
    // 非圆环
    ctx.moveTo(x, y);
  } else {
    if (limitedOuterCornerRadiusMax > 0) {
      const cornerRadius1 = Math.min(outerCornerRadius1, limitedOuterCornerRadiusMax);
      const cornerRadius2 = Math.min(outerCornerRadius2, limitedOuterCornerRadiusMax);
      const ct0 = computeCornerTangents(xirs, yirs, xrs, yrs, r2, cornerRadius1, !counterclockwise);
      const ct1 = computeCornerTangents(xre, yre, xire, yire, r2, cornerRadius2, !counterclockwise);
      ctx.moveTo(x + ct0.cx + ct0.x0, y + ct0.cy + ct0.y0);

      if (limitedOuterCornerRadiusMax < outerCornerRadiusMax && cornerRadius1 === cornerRadius2) {
        ctx.arc(x + ct0.cx, y + ct0.cy, limitedOuterCornerRadiusMax, Math.atan2(ct0.y0, ct0.x0), Math.atan2(ct1.y0, ct1.x0), counterclockwise);
      } else {
      // 绘制圆角和圆弧
        cornerRadius1 > 0 && ctx.arc(x + ct0.cx, y + ct0.cy, cornerRadius1, Math.atan2(ct0.y0, ct0.x0), Math.atan2(ct0.y1, ct0.x1), counterclockwise);
        ctx.arc(x, y, r2, Math.atan2(ct0.cy + ct0.y1, ct0.cx + ct0.x1), Math.atan2(ct1.cy + ct1.y1, ct1.cx + ct1.x1), counterclockwise);
        cornerRadius2 > 0 && ctx.arc(x + ct1.cx, y + ct1.cy, cornerRadius2, Math.atan2(ct1.y1, ct1.x1), Math.atan2(ct1.y0, ct1.x0), counterclockwise);
      }
    } else {
      ctx.arc(x, y, r1, eAngle, sAngle, !counterclockwise);
    }
  }

  if (limitedInnerCornerRadiusMax > 0) {
    const crStart = Math.min(innerCornerRadius1, limitedInnerCornerRadiusMax);
    const crEnd = Math.min(innerCornerRadius2, limitedInnerCornerRadiusMax);
    const ct0 = computeCornerTangents(xire, yire, xre, yre, r1, -crEnd, !counterclockwise);
    const ct1 = computeCornerTangents(xrs, yrs, xirs, yirs, r1, -crStart, !counterclockwise);
    ctx.lineTo(x + ct0.cx + ct0.x0, y + ct0.cy + ct0.y0);

    if (limitedInnerCornerRadiusMax < innerCornerRadiusMax && crStart === crEnd) {
      ctx.arc(x + ct0.cx, y + ct0.cy, limitedInnerCornerRadiusMax, Math.atan2(ct0.y0, ct0.x0), Math.atan2(ct1.y0, ct1.x0), counterclockwise);
    } else {
      // 绘制圆角和圆弧
      crEnd > 0 && ctx.arc(x + ct0.cx, y + ct0.cy, crEnd, Math.atan2(ct0.y0, ct0.x0), Math.atan2(ct0.y1, ct0.x1), counterclockwise);
      ctx.arc(x, y, r1, Math.atan2(ct0.cy + ct0.y1, ct0.cx + ct0.x1), Math.atan2(ct1.cy + ct1.y1, ct1.cx + ct1.x1), !counterclockwise);
      crStart > 0 && ctx.arc(x + ct1.cx, y + ct1.cy, crStart, Math.atan2(ct1.y1, ct1.x1), Math.atan2(ct1.y0, ct1.x0), counterclockwise);
    }
  } else {
    ctx.arc(x, y, r2, sAngle, eAngle, counterclockwise);
  }

  ctx.closePath();
  ctx.fill();
  // 绘制间隔线
  drawBorder(borderColor, borderWidth, ctx, x, r2, sAngle, y, eAngle, noInnerRadius, r1);
  ctx.restore();
}

function buildSectorParam(r2: number, sAngle: any, r1: number, eAngle: any, borderRadius: number) {
  let innerCornerRadius1;
  let innerCornerRadius2;
  let outerCornerRadius1;
  let outerCornerRadius2;

  let outerCornerRadiusMax;
  let innerCornerRadiusMax;
  let limitedOuterCornerRadiusMax = 0;
  let limitedInnerCornerRadiusMax = 0;

  let xre;
  let yre;
  let xirs;
  let yirs;

  const xrs = r2 * Math.cos(sAngle);
  const yrs = r2 * Math.sin(sAngle);
  const xire = r1 * Math.cos(eAngle);
  const yire = r1 * Math.sin(eAngle);
  // 有圆角配置则计算相关参数，用于判断是否绘制圆角以及计算绘制时的圆心位置
  if (borderRadius) {
    const halfRadius = Math.abs(r2 - r1) / 2;
    const dr = Math.abs(r2 - r1);

    [innerCornerRadius1,
      innerCornerRadius2,
      outerCornerRadius1,
      outerCornerRadius2,
    ] = calculateCornerRadius(borderRadius, dr);
    // 当外环或者内环的圆角的半径不一致时
    const ocrs = Math.min(halfRadius, outerCornerRadius1);
    const ocre = Math.min(halfRadius, outerCornerRadius2);
    const icrs = Math.min(halfRadius, innerCornerRadius1);
    const icre = Math.min(halfRadius, innerCornerRadius2);
    limitedOuterCornerRadiusMax = Math.max(ocrs, ocre);
    outerCornerRadiusMax = limitedOuterCornerRadiusMax;
    limitedInnerCornerRadiusMax = Math.max(icrs, icre);
    innerCornerRadiusMax = limitedInnerCornerRadiusMax;

    if (outerCornerRadiusMax > 0 || innerCornerRadiusMax > 0) {
      xre = r2 * Math.cos(eAngle);
      yre = r2 * Math.sin(eAngle);
      xirs = r1 * Math.cos(sAngle);
      yirs = r1 * Math.sin(sAngle);
      const arc = Math.abs(eAngle - sAngle); // 取结束角度和开始角度差值的绝对值
      if (arc < Math.PI) {
        const it = intersect(xrs, yrs, xirs, yirs, xre, yre, xire, yire);
        if (it) {
          const x0 = xrs - it[0];
          const y0 = yrs - it[1];
          const x1 = xre - it[0];
          const y1 = yre - it[1];
          const a = 1 / Math.sin(Math.acos((x0 * x1 + y0 * y1) / (Math.sqrt(x0 * x0 + y0 * y0) * Math.sqrt(x1 * x1 + y1 * y1))) / 2);
          const b = Math.sqrt(it[0] * it[0] + it[1] * it[1]);
          limitedOuterCornerRadiusMax = Math.min(outerCornerRadiusMax, (r2 - b) / (a + 1));
          limitedInnerCornerRadiusMax = Math.min(innerCornerRadiusMax, (r1 - b) / (a - 1));
        }
      }
    }
  }
  return { limitedOuterCornerRadiusMax, outerCornerRadius1, outerCornerRadius2, xirs, yirs, xrs, yrs, xre, yre, xire, yire, outerCornerRadiusMax, limitedInnerCornerRadiusMax, innerCornerRadius1, innerCornerRadius2, innerCornerRadiusMax };
}

function drawBorder(borderColor: string, borderWidth: number, ctx: any, x: any, r2: number, sAngle: any, y: any, eAngle: any, noInnerRadius: boolean, r1: number) {
  if (borderColor && borderWidth > 0) {
    ctx.lineWidth = borderWidth;
    ctx.strokeStyle = borderColor;
    const sAnglePoint = { x: x + r2 * Math.cos(sAngle), y: y + r2 * Math.sin(sAngle) };
    const eAnglePoint = { x: x + r2 * Math.cos(eAngle), y: y + r2 * Math.sin(eAngle) };
    ctx.beginPath();
    if (noInnerRadius) {
      ctx.moveTo(x, y);
      ctx.lineTo(sAnglePoint.x, sAnglePoint.y);
      ctx.moveTo(eAnglePoint.x, eAnglePoint.y);
      ctx.lineTo(x, y);
    } else {
      ctx.moveTo(x + r1 * Math.cos(sAngle), y + r1 * Math.sin(sAngle));
      ctx.lineTo(sAnglePoint.x, sAnglePoint.y);
      ctx.moveTo(eAnglePoint.x, eAnglePoint.y);
      ctx.lineTo(x + r1 * Math.cos(eAngle), y + r1 * Math.sin(eAngle));
    }
    ctx.stroke();
  }
}

/**
 * 计算圆角切线的点
 */
function computeCornerTangents(
  x0: number, y0: number,
  x1: number, y1: number,
  radius: number, cornerRadius: number,
  counterclockwise: boolean,
) {
  const x01 = x0 - x1;
  const y01 = y0 - y1;
  const lo = (counterclockwise ? cornerRadius : -cornerRadius) / Math.sqrt(x01 * x01 + y01 * y01);
  const ox = lo * y01;
  const oy = -lo * x01;
  const x11 = x0 + ox;
  const y11 = y0 + oy;
  const x10 = x1 + ox;
  const y10 = y1 + oy;
  const x00 = (x11 + x10) / 2;
  const y00 = (y11 + y10) / 2;
  const dx = x10 - x11;
  const dy = y10 - y11;
  const d2 = dx * dx + dy * dy;
  const r = radius - cornerRadius;
  const s = x11 * y10 - x10 * y11;
  const d = (dy < 0 ? -1 : 1) * Math.sqrt(Math.max(0, r * r * d2 - s * s));
  let cx0 = (s * dy - dx * d) / d2;
  let cy0 = (-s * dx - dy * d) / d2;
  const cx1 = (s * dy + dx * d) / d2;
  const cy1 = (-s * dx + dy * d) / d2;
  const dx0 = cx0 - x00;
  const dy0 = cy0 - y00;
  const dx1 = cx1 - x00;
  const dy1 = cy1 - y00;

  if (dx0 * dx0 + dy0 * dy0 > dx1 * dx1 + dy1 * dy1) {
    cx0 = cx1;
    cy0 = cy1;
  }

  return {
    cx: cx0,
    cy: cy0,
    x0: -ox,
    y0: -oy,
    x1: cx0 * (radius / r - 1),
    y1: cy0 * (radius / r - 1),
  };
}

function intersect(
  x0: number, y0: number,
  x1: number, y1: number,
  x2: number, y2: number,
  x3: number, y3: number,
): [number, number] {
  const dx10 = x1 - x0;
  const dy10 = y1 - y0;
  const dx32 = x3 - x2;
  const dy32 = y3 - y2;
  let t = dy32 * dx10 - dx32 * dy10;
  if (t * t < 0.001) {
    return;
  }
  t = (dx32 * (y0 - y2) - dy32 * (x0 - x2)) / t;
  return [x0 + t * dx10, y0 + t * dy10];
}

/**
 * 根据itemStyle的borderRadius计算四个圆角的半径
 * @param cornerRadius itemStyle的borderRadius
 * @returns Array<number> 四个圆角的半径数组
 */
function calculateCornerRadius(borderRadius: number | string | Array<number | string>, dr): Array<number> {
  let cornerRadius = borderRadius as any;
  if (!Array.isArray(cornerRadius)) {
    cornerRadius = [borderRadius, borderRadius, borderRadius, borderRadius];
  }
  const cornerRadiusNumber = cornerRadius.map(item => convertPercent(dr, item));

  let radiusArr: Array<number>;
  const len = cornerRadiusNumber.length;
  if (!len) {
    return cornerRadiusNumber;
  }
  if (len === 1) {
    radiusArr = [cornerRadiusNumber[0], cornerRadiusNumber[0], 0, 0];
  } else if (len === 2) {
    radiusArr = [cornerRadiusNumber[0], cornerRadiusNumber[0], cornerRadiusNumber[1], cornerRadiusNumber[1]];
  } else if (len === 3) {
    radiusArr = cornerRadiusNumber.concat(cornerRadiusNumber[2]);
  } else {
    radiusArr = cornerRadiusNumber;
  }
  return radiusArr;
}
/**
 * 坐标四舍五入
 * @param point 点
 * @param ignore 忽略四舍五入
 */
export function pointRound(point, ignore = false) {
  if (ignore) {
    return { x: point.x, y: point.y };
  }
  return { x: Math.round(point.x), y: Math.round(point.y) };
}
// 解决canvas画图模糊的问题
export function setCanvasSize(canvas, width, height, devicePixelRatio = undefined) {
  if (canvas) {
    // eslint-disable-next-line no-param-reassign
    canvas.style.width = `${width}px`;
    // eslint-disable-next-line no-param-reassign
    canvas.style.height = `${height}px`;
    // Set actual size in memory (scaled to account for extra pixel density).
    // IE9 window.devicePixelRatio是空值
    const scale = devicePixelRatio || window.devicePixelRatio || 1; // <--- Change to 1 on retina screens to see blurry canvas.
    // eslint-disable-next-line no-param-reassign
    canvas.width = width * scale;
    // eslint-disable-next-line no-param-reassign
    canvas.height = height * scale;
    // Normalize coordinate system to use css pixels.
    const ctx = canvas.getContext('2d');
    ctx?.scale?.(scale, scale);
    // ctx?.scale?.(zoom, zoom);
  }
}

export function getDomRect(dom: HTMLElement) {
  if (!dom) {
    return null;
  }
  const rect = dom.getBoundingClientRect();
  // 兼容IE11, getBoundingClientRect不支持x,y, 需要使用left和top替代
  if (rect.x === undefined || rect.y === undefined) {
    rect.x = rect.left;
    rect.y = rect.top;
  }
  return rect;
}

export function stretchRect(rect, widthSpan, heightSpan) {
  return { x: rect.x - widthSpan, y: rect.y - heightSpan, width: rect.width + 2 * widthSpan, height: rect.height * 2 };
}

/**
 * 获取两个矩形的公共部分
 * @param rect1
 * @param rect2
 */
export function getSectionIntersect(rect1, rect2) {
  const maxLeftTop = { x: Math.max(rect1.x, rect2.x), y: Math.max(rect1.y, rect2.y) };
  const minRightBottom = {
    x: Math.min(rect1.x + rect1.width, rect2.x + rect2.width),
    y: Math.min(rect1.y + rect1.height, rect2.y + rect2.height),
  };
  if (minRightBottom.x - maxLeftTop.x <= 0 || minRightBottom.y - maxLeftTop.y < 0) {
    return null;
  }
  const width = minRightBottom.x - maxLeftTop.x;
  const height = minRightBottom.y - maxLeftTop.y;
  return { x: maxLeftTop.x, y: maxLeftTop.y, width, height };
}

const defaultColorSpace = 'rgba';

/**
 * 矩形是否和imageData相交
 *
 * @param imageData context.getImageData返回值
 * @param imageRect 图像的起点长宽
 * @param rect
 */
export function pixelIntersectByRect(imageData, imageRect, rect, colorSpace = defaultColorSpace) {
  const rgbType = typeof colorSpace === 'string' ?  colorSpace.toUpperCase() : defaultColorSpace.toUpperCase();
  const redIndex = convertToNum(rgbType.indexOf('R'), 0);
  const greenIndex = convertToNum(rgbType.indexOf('G'), 1);
  const bIndex = convertToNum(rgbType.indexOf('B'), 2);
  const common = getSectionIntersect(imageRect, rect);
  if (!common) {
    return false;
  }
  const { data } = imageData;
  const xOffset = common.x - imageRect.x;
  const yOffset = common.y - imageRect.y;
  const { width } = common;
  const { height } = common;

  for (let i = yOffset; i < yOffset + height; i++) {
    for (let j = xOffset; j < xOffset + width; j++) {
      const start = (i * imageRect.width + j) * 4;
      if (data[start + redIndex] > 0 || data[start + greenIndex] || data[start + bIndex]) {
        return true;
      }
    }
  }
  return false;
}

export function posIsInDraw(element: { getRect: Function; draw: Function }, pos: PrimitivePoint) {
  const rect = element.getRect();
  const targetRect: Rect = { x: 0, y: 0, width: 2, height: 2 };
  if (validateRect(rect) && isInRect(rect, pos?.x, pos?.y)) {
    const canvas: HTMLCanvasElement = getShadowCanvas(targetRect.width, targetRect.height);
    const ctx = canvas?.getContext('2d');
    const rectCenter = getRectCenter(targetRect);
    const offset = vectorSub(rectCenter, pos);
    if (ctx) {
      const canvasRect = canvas.getBoundingClientRect();
      ctx.save();
      ctx.clearRect(0, 0, canvasRect.width, canvasRect.height);
      ctx.translate(offset.x, offset.y);
      element.draw(ctx);
      ctx.restore();
      const data: any = ctx.getImageData(0, 0, targetRect.width, targetRect.height);
      const result = pixelIntersectByRect(
        data,
        { x: 0, y: 0, width: targetRect.width, height: targetRect.height },
        targetRect,
        data?.colorSpace,
      );
      return result;
    }
  }
  return false;
}

function optimization(line, width) {
  // 保证同一个x上画的点不超过4个(头尾，最小最大值)
  if (!line || isNaN(width) || width === 0) {
    return line;
  }
  const scale = Math.floor(line.length / width);
  if (scale < 5) {
    // 一个像素上少于5个点不进行优化
    return line;
  }
  const size = Math.ceil(line.length / scale);
  let result = [];
  for (let i = 0; i < size; i++) {
    const begin = i * scale;
    let end = (i + 1) * scale;
    end = end > line.length ? line.length : end;
    const array = filter(line.slice(begin, end));
    result = result.concat(array);
  }
  return result;
}

/**
 * 获取气泡的位置
 */
export function getBubblePosition(viewRect: Rect, arrowsPoint, label) {
  const textWidth = getTextWidth(label, '12px sans-serif') + X_PADDING;
  let position = '';
  if (!viewRect) {
    return position;
  }
  const horizontalLength = viewRect.x + viewRect.width - arrowsPoint.x;
  const verticalLength = arrowsPoint.y - viewRect.y;
  // 右侧和顶部都可以放下
  if (horizontalLength >= textWidth && verticalLength >= BUBBLE_HEIGHT) {
    position = BubblePosition.TOP_RIGHT;
  }
  // 右侧可以放下，顶部放不下
  if (horizontalLength >= textWidth + 8 && verticalLength < BUBBLE_HEIGHT) {
    // position = BubblePosition.BUTTON_RIGHT;
    position = BubblePosition.TOP_RIGHT;
  }
  // 右侧放不下，顶部可以放下
  if (horizontalLength < textWidth && verticalLength >= BUBBLE_HEIGHT) {
    position = BubblePosition.TOP_LEFT;
  }
  // 右侧放不下，顶部放不下
  if (horizontalLength < textWidth + 8 && verticalLength < BUBBLE_HEIGHT) {
    // position = BubblePosition.BUTTON_LEFT;
    position = BubblePosition.TOP_LEFT;
  }
  return position;
}

function fillBubble(ctx, strokeStyle, fillStyle, globalAlpha = 0.8) {
  ctx.save();
  // 路径闭合
  if (strokeStyle) {
    ctx.strokeStyle = strokeStyle;
    ctx.lineWidth = 1;
    ctx.lineJoin = 'round';
    ctx.stroke();
  }
  if (fillStyle) {
    ctx.fillStyle = fillStyle;
    ctx.globalAlpha = globalAlpha;
    ctx.fill();
  }
  ctx.restore();
}

function drawBubbleText(ctx, label, font, point, maxPointLabelInfo, fontColor = '#525559') {
  if (maxPointLabelInfo) {
    const textWidth1 = getTextWidth(maxPointLabelInfo.xValue, font);
    const textWidth2 = getTextWidth(' ', font);
    drawText(ctx, maxPointLabelInfo.xValue, point.x, point.y, fontColor, font, 'start', 'middle');
    drawText(ctx, ' ', point.x + textWidth1, point.y, fontColor, font, 'start', 'middle');
    const FONT_BOLD = 'bold 12px sans-serif';
    drawText(
      ctx,
      maxPointLabelInfo.yValue,
      point.x + textWidth1 + textWidth2,
      point.y,
      fontColor,
      FONT_BOLD,
      'start',
      'middle',
    );
    return;
  }
  drawText(ctx, label, point.x, point.y, fontColor, font, 'start', 'middle');
}

/**
 * 绘制气泡提示信息
 */
export function drawBubble(
  ctx,
  viewRect,
  maxPointLabel: PointInfo,
  label,
  strokeStyle,
  fillStyle,
  advancedFormatter,
  fontColor: any = undefined,
  alpha = 0.8,
) {
  const arrowsPoint = maxPointLabel.point;
  if (!viewRect || !arrowsPoint) {
    return;
  }
  const FONT = '12px sans-serif';
  let textWidth = getTextWidth(label, FONT);
  const position = getBubblePosition(viewRect, arrowsPoint, label);
  let rect = viewRect;
  let maxPointLabelInfo;
  if (advancedFormatter) {
    maxPointLabelInfo = advancedFormatter({ xValue: maxPointLabel.xValue, yValue: maxPointLabel.getValue() });
    const textWidth1 = getTextWidth(maxPointLabelInfo.xValue, FONT);
    const textWidth2 = getTextWidth(' ', FONT);
    const textWidth3 = getTextWidth(maxPointLabelInfo.yValue, FONT);
    textWidth = textWidth1 + textWidth2 + textWidth3;
  }
  ctx.beginPath();
  switch (position) {
    case BubblePosition.TOP_RIGHT:
      rect = {
        x: arrowsPoint.x,
        y: arrowsPoint.y - BUBBLE_HEIGHT_TOTAL,
        width: textWidth + X_PADDING_TOTAL,
        height: BUBBLE_HEIGHT,
      };
      // 移动到开始点
      ctx.moveTo(rect.x, rect.y);
      // 1. 顶部水平线
      ctx.lineTo(rect.x + rect.width, rect.y);
      // 2. 右侧竖直线
      ctx.lineTo(rect.x + rect.width, rect.y + rect.height);
      // 3. 下部水平线
      ctx.lineTo(rect.x + 8, rect.y + rect.height);
      // 4. 到最大值的线
      ctx.lineTo(arrowsPoint.x, arrowsPoint.y);
      fillBubble(ctx, strokeStyle, fillStyle, alpha);
      // drawText(ctx, label, rect.x + 10, rect.y + 15, "#525559", FONT, 'start', 'middle');
      drawBubbleText(ctx, label, FONT, { x: rect.x + X_PADDING, y: rect.y + Y_PADDING }, maxPointLabelInfo, fontColor);
      break;
    case BubblePosition.TOP_LEFT:
      rect = {
        x: arrowsPoint.x - textWidth - X_PADDING_TOTAL,
        y: arrowsPoint.y - BUBBLE_HEIGHT_TOTAL,
        width: textWidth + X_PADDING_TOTAL,
        height: BUBBLE_HEIGHT,
      };
      // 移动到开始点
      ctx.moveTo(rect.x, rect.y);
      // 1. 顶部水平线
      ctx.lineTo(rect.x + rect.width, rect.y);
      // 2. 右侧竖直线
      ctx.lineTo(rect.x + rect.width, rect.y + rect.height + ARROW_HEIGHT);
      // 3. 下部水平线
      ctx.lineTo(rect.x + rect.width - ARROW_HEIGHT, rect.y + rect.height);
      // 4. 到最大值的线
      ctx.lineTo(rect.x, rect.y + rect.height);
      fillBubble(ctx, strokeStyle, fillStyle);
      // drawText(ctx, label, rect.x + 10, rect.y + 15, "#525559", FONT, 'start', 'middle');
      drawBubbleText(ctx, label, FONT, { x: rect.x + X_PADDING, y: rect.y + Y_PADDING }, maxPointLabelInfo, fontColor);
      break;
    case BubblePosition.BUTTON_LEFT:
      rect = {
        x: arrowsPoint.x - textWidth - X_PADDING_TOTAL - ARROW_HEIGHT,
        y: arrowsPoint.y,
        width: textWidth + X_PADDING_TOTAL + ARROW_HEIGHT,
        height: BUBBLE_HEIGHT,
      };
      // 移动到开始点
      ctx.moveTo(rect.x, rect.y);
      // 1. 顶部水平线
      ctx.lineTo(rect.x + rect.width, rect.y);
      // 2. 右侧箭头线
      ctx.lineTo(rect.x + rect.width - ARROW_HEIGHT, rect.y + ARROW_HEIGHT);
      // 3.右侧竖直线
      ctx.lineTo(rect.x + rect.width - ARROW_HEIGHT, rect.y + rect.height);
      // 4. 下部水平线
      ctx.lineTo(rect.x, rect.y + rect.height);
      fillBubble(ctx, strokeStyle, fillStyle);
      // drawText(ctx, label, rect.x + 10, rect.y + 15, "#525559", FONT, 'start', 'middle');
      drawBubbleText(ctx, label, FONT, { x: rect.x + X_PADDING, y: rect.y + Y_PADDING }, maxPointLabelInfo, fontColor);
      break;
    case BubblePosition.BUTTON_RIGHT:
      rect = {
        x: arrowsPoint.x,
        y: arrowsPoint.y,
        width: textWidth + X_PADDING_TOTAL + ARROW_HEIGHT,
        height: BUBBLE_HEIGHT,
      };
      // 移动到开始点
      ctx.moveTo(rect.x, rect.y);
      // 1. 顶部水平线
      ctx.lineTo(rect.x + rect.width, rect.y);
      // 2. 右侧竖直线
      ctx.lineTo(rect.x + rect.width, rect.y + rect.height);
      // 3.箭头倾斜线
      ctx.lineTo(rect.x + ARROW_HEIGHT, rect.y + rect.height);
      // 4. 下部水平线
      ctx.lineTo(rect.x + ARROW_HEIGHT, rect.y + ARROW_HEIGHT);
      fillBubble(ctx, strokeStyle, fillStyle);
      drawBubbleText(
        ctx,
        label,
        FONT,
        { x: rect.x + X_PADDING + ARROW_HEIGHT, y: rect.y + Y_PADDING },
        maxPointLabelInfo,
        fontColor,
      );
      // drawText(ctx, label, rect.x + 10 + 8, rect.y + 15, "#525559", FONT, 'start', 'middle');
      break;

    default:
  }

  // drawRect(ctx, rect.x, rect.y, rect.width, rect.height, '#1E222D', '#1E222D');

  // ctx.lineTo(arrowsPoint.x - 10, rect.y + rect.height);
  // ctx.lineTo(arrowsPoint.x - 10, rect.y + rect.height);
  // ctx.lineTo(rect.x, rect.y + rect.height);
}

/*
保留头部尾部,找出y值最大最小的点(最多只留4个点)，并把相连的null去重
_filter([{x:1,y:11},{x:2,y:9},{x:3,y:8},{x:4,y:3},{x:5,y:2},{x:6,y:0},{x:7,y:11},{x:8,y:25},{x:9,y:12},{x:10,y:99},{x:11,y:88},{x:12,y:88}]) = [{x:1,y:11},{x:6,y:0},{x:10,y:99},{x:12,y:88}]
_filter([null,{x:0,y:0},{x:0,y:1},null,null,{x:0,y:1},{x:0,y:0},null,null,{x:0,y:2},null]) = [null, {x:0,y:0}, {x:0,y:1}, null, {x:0,y:1}, {x:0,y:0}, null, {x:0,y:2}, null]
_filter([null,{x:0,y:0},{x:0,y:1},null,null,null,null,{x:0,y:2},null,{x:0,y:2},{x:0,y:1}])=[null, {x:0,y:0}, {x:0,y:1}, null, {x:0,y:2}, null, {x:0,y:2}, {x:0,y:1}]
_filter([null,null,null,null,null]) = [null]
_filter([null,null,null,null,{x:0,y:1}]) = [null, {x:0,y:1}]
*/

function filter(line) {
  const result: any = [];
  // 最小值的点
  let min;
  // 最大值的点
  let max;
  // 尾部点
  let tail;
  // 头部点
  let head;
  for (let i = 0; i < line.length; i++) {
    const point = line[i];
    if (point && !equal(point.y, null)) {
      if (!equal(max, null)) {
        if (point.y > max.y) {
          max = point;
          tail = null;
        } else if (point.y < min?.y) {
          min = point;
          tail = point;
        } else {
          tail = point;
        }
      } else if (!equal(min, null)) {
        if (point.y >= min.y) {
          max = point;
        } else {
          max = min;
          min = point;
        }
      } else if (equal(head, null)) {
        head = point;
      } else if (equal(min, null)) {
        min = point;
      }
    } else {
      if (!equal(head, null)) {
        result.push(head);
        head = null;
      }
      if (!equal(max, null)) {
        if (max?.x < min?.x) {
          result.push(max);
          result.push(min);
        } else {
          result.push(min);
          result.push(max);
        }
        min = null;
        max = null;
      } else if (!equal(min, null)) {
        result.push(min);
        min = null;
      }

      if (!equal(tail, null)) {
        result.push(tail);
        tail = null;
      }

      if (!equal(line[i + 1], null) || i === line.length - 1) {
        result.push(point);
      }
    }
  }
  if (!equal(head, null)) {
    result.push(head);
  }
  if (!equal(max, null)) {
    if (max.x < min.x) {
      result.push(max);
      result.push(min);
    } else {
      result.push(min);
      result.push(max);
    }
  } else if (!equal(min, null)) {
    result.push(min);
  }

  if (!equal(tail, null)) {
    result.push(tail);
  }
  return result;
}

export function optimize(valueArray, axisLength, startIndex, endIndex, notOptimize = false) {
  let array = valueArray || [];
  const startIndexTemp = startIndex || 0;
  const endIndexTemp = endIndex || array.length;
  array = array.slice(startIndex, endIndexTemp + 1);
  let points: any = [];
  if (array.length > 0) {
    points = new Array(array.length);
    for (let i = 0; i < array.length; i++) {
      const value = convertToNum(array[i]);
      points[i] = { x: i, y: value, index: i + startIndexTemp };
    }
  }
  if (!notOptimize) {
    return points;
  }
  return optimization(points, axisLength) || [];
}

export function splitTextByWidth(text, font, tWidth) {
  if (!text || typeof text !== 'string' || typeof tWidth !== 'number') {
    return text;
  }
  const result: any = [];
  const fontTemp = font || DEFAULT_FONT_FAMILY;
  let width = getTextWidth(text, fontTemp);
  if (width > tWidth) {
    let cursor = 0;
    while (cursor < text.length) {
      const str = text.substring(cursor, text.length);
      let start = 0;
      let end = str.length - 1;
      let count = 0;
      let sub = str;
      let center;
      if (getTextWidth(str, font) > tWidth) {
        // 循环找出不超过tWidth宽度的字符串长度
        while (count < str.length && end > start) {
          count += 1;
          center = Math.floor((start + end) / 2);
          if (center === start) {
            break;
          } else {
            sub = str.substring(0, center + 1);
            width = getTextWidth(sub, font);
            if (width > tWidth) {
              end = center;
            } else {
              start = center;
            }
          }
        }

        const temp = str.substring(0, start + 1);
        if (getTextWidth(temp, font) < tWidth) {
          result.push(temp);
        } else {
          // 即使是一个字符也超过了tWidth宽度
          return result;
        }
        cursor += temp.length;
      } else {
        result.push(str);
        cursor += str.length;
      }
    }
    return result;
  }
  return [text];
}

// 计算大小为size的矩形在targetRect的左上角坐标
export function calculatePosition(
  targetRect,
  size,
  align = { horizontal: 'left', vertical: 'top' },
  overflowAlign = { horizontal: 'left', vertical: 'top' },
) {
  let { x } = targetRect;
  let { y } = targetRect;
  let { horizontal } = align;
  let { vertical } = align;
  if (targetRect.width < size.width) {
    horizontal = overflowAlign.horizontal;
  }
  if (targetRect.height < size.height) {
    vertical = overflowAlign.vertical;
  }
  switch (horizontal) {
    case 'middle':
    case 'center':
      x = targetRect.x + (targetRect.width - size.width) / 2;
      break;
    case 'right':
      x = targetRect.x + targetRect.width - size.width;
      break;
    default:
      x = targetRect.x;
      break;
  }

  switch (vertical) {
    case 'middle':
    case 'center':
      y = targetRect.y + (targetRect.height - size.height) / 2;
      break;
    case 'bottom':
      y = targetRect.y + (targetRect.height - size.height);
      break;
    default:
      y = targetRect.y;
      break;
  }
  return { x, y };
}

export function getRectFromAlign(
  centerRect: Rect,
  size,
  horizontal = HorizontalAlign.LEFT,
  vertical = VerticalAlign.TOP,
) {
  if (!validateRect(centerRect) || !(isNum(size.width) && isNum(size.height))) {
    return;
  }
  let x;
  let y;
  if (horizontal === HorizontalAlign.RIGHT) {
    x = centerRect.x + centerRect.width;
  } else if (horizontal === HorizontalAlign.LEFT) {
    x = centerRect.x - size.width;
  } else if (horizontal === HorizontalAlign.INSIDE_LEFT) {
    x = centerRect.x;
  } else if (horizontal === HorizontalAlign.INSIDE_RIGHT) {
    x = centerRect.x + centerRect.width - size.width;
  } else {
    x = centerRect.x + ((centerRect.width - size.width) / 2);
  }

  if (vertical === VerticalAlign.TOP) {
    y = centerRect.y - size.height;
  } else if (vertical === VerticalAlign.BOTTOM) {
    y = centerRect.y + centerRect.height;
  } else if (vertical === VerticalAlign.INSIDE_TOP) {
    y = centerRect.y;
  } else if (vertical === VerticalAlign.INSIDE_BOTTOM) {
    y = centerRect.y + centerRect.height - size.height;
  } else {
    y = centerRect.y + ((centerRect.height - size.height) / 2);
  }

  return {
    x,
    y,
    width: size.width,
    height: size.height,
  };
}

export function calculateRectLeftTopPosition(
  size: { width: number; height: number },
  x,
  y,
  horizontal: 'left' | 'middle' | 'right' | 'center',
  vertical: 'top' | 'middle' | 'bottom',
  offset?: [number, number],
) {
  const { width, height } = size;
  let posX = x;
  let posY = y;
  if (horizontal === 'left') {
    posX = x;
  } else if (horizontal === 'middle' || horizontal === 'center') {
    posX = x - width / 2;
  } else if (horizontal === 'right') {
    posX = x - width;
  }
  if (vertical === 'top') {
    posY = y;
  } else if (vertical === 'middle') {
    posY = y - height / 2;
  } else if (vertical === 'bottom') {
    posY = y - height;
  }
  let offsetX = 0;
  let offsetY = 0;
  if (Array.isArray(offset) && isNum(offset[0]) && isNum(offset[1])) {
    [offsetX, offsetY] = offset;
  }
  posX += offsetX;
  posY += offsetY;
  return { x: posX, y: posY };
}

/**
 * 在区域中获取指定位置的坐标值
 * @param rect 位置信息
 * @param horizontal 横向位置
 * @param vertical 纵向位置
 * @returns
 */
export function getPositionFromRect(
  rect: Rect,
  horizontal: 'middle' | 'center' | 'left' | 'right' = 'left',
  vertical: 'middle' | 'top' | 'bottom' = 'top',
) {
  if (validateRect(rect)) {
    const { x, y, width, height } = rect;
    let posX = x;
    let posY = y;
    if (horizontal === 'right') {
      posX = x + width;
    } else if (horizontal === 'middle' || horizontal === 'center') {
      posX = x + width / 2;
    }

    if (vertical === 'middle') {
      posY = y + height / 2;
    } else if (vertical === 'bottom') {
      posY = y + height;
    }
    return { x: posX, y: posY };
  }
}

export function compareRect(rect, rectangle) {
  if ((equal(rect, null) && !equal(rectangle, null)) || (!equal(rect, null) && equal(rectangle, null))) {
    return false;
  }
  if (
    !equal(rect.x, rectangle.x)
    || !equal(rect.y, rectangle.y)
    || !equal(rect.width, rectangle.width)
    || !equal(rect.height, rectangle.height)
  ) {
    return false;
  }
  return true;
}

export function rectMinusRect(from, to) {
  return {
    paddingTop: from.y - to.y,
    paddingLeft: from.x - to.x,
    paddingRight: to.x + to.width - from.x - from.width,
    paddingBottom: to.y + to.height - from.y - from.height,
  };
}

export function setPaddingsIfNotEqual(oldPaddings: Paddings, otherPaddings: Paddings) {
  const paddings = { ...oldPaddings };
  const paddingLeft: number = convertToNum(get(otherPaddings, ['paddingLeft']));
  const paddingRight: number = convertToNum(get(otherPaddings, ['paddingRight']));
  const paddingTop: number = convertToNum(get(otherPaddings, ['paddingTop']));
  const paddingBottom: number = convertToNum(get(otherPaddings, ['paddingBottom']));
  let change = false;
  if (!equal(paddingLeft, null) && paddings.paddingLeft !== paddingLeft) {
    paddings.paddingLeft = paddingLeft;
    change = true;
  }
  if (!equal(paddingRight, null) && paddings.paddingRight !== paddingRight) {
    paddings.paddingRight = paddingRight;
    change = true;
  }
  if (!equal(paddingTop, null) && paddings.paddingTop !== paddingTop) {
    paddings.paddingTop = paddingTop;
    change = true;
  }

  if (!equal(paddingBottom, null) && paddings.paddingBottom !== paddingBottom) {
    paddings.paddingBottom = paddingBottom;
    change = true;
  }
  return change ? paddings : oldPaddings;
}

export function getPaddings(paddingsMap: Paddings): Paddings {
  return {
    paddingLeft: convertToNum(paddingsMap?.paddingLeft, 0),
    paddingRight: convertToNum(paddingsMap?.paddingRight, 0),
    paddingTop: convertToNum(paddingsMap?.paddingTop, 0),
    paddingBottom: convertToNum(paddingsMap?.paddingBottom, 0),
  };
}
export function getPaddingFromArray(paddings: any) {
  let paddingParam = paddings;
  if (isNum(paddingParam)) {
    paddingParam = [paddingParam] as number[];
  }
  if (!(paddings instanceof Array)) {
    return getPaddings(paddings);
  }
  let paddingLeft = 0;
  let paddingRight = 0;
  let paddingTop = 0;
  let paddingBottom = 0;
  if (paddingParam instanceof Array) {
    if (paddingParam.length === 1) {
      const [padding] = paddingParam;
      paddingLeft = padding;
      paddingRight = padding;
      paddingTop = padding;
      paddingBottom = padding;
    } else if (paddingParam.length === 2) {
      const [paddingToBottom, paddingLeftRight] = paddingParam;
      paddingTop = paddingToBottom;
      paddingBottom = paddingToBottom;
      paddingLeft = paddingLeftRight;
      paddingRight = paddingLeftRight;
    } else if (paddingParam.length === 3) {
      const [paddingT, paddingLR, paddingB] = paddingParam;
      paddingTop = paddingT;
      paddingLeft = paddingLR;
      paddingRight = paddingLR;
      paddingBottom = paddingB;
    } else if (paddingParam.length > 3) {
      const [paddingT, paddingR, paddingB, paddingL] = paddingParam;
      paddingTop = paddingT;
      paddingRight = paddingR;
      paddingBottom = paddingB;
      paddingLeft = paddingL;
    }
  }
  return {
    paddingLeft: convertToNum(paddingLeft, 0),
    paddingRight: convertToNum(paddingRight, 0),
    paddingTop: convertToNum(paddingTop, 0),
    paddingBottom: convertToNum(paddingBottom, 0),
  };
}

// export function toPaddings(paddings: SimplePaddings): Paddings {
//   return {
//     paddingLeft: convertToNum(paddings?.left, 0),
//     paddingRight: convertToNum(paddings?.right, 0),
//     paddingTop: convertToNum(paddings?.top, 0),
//     paddingBottom: convertToNum(paddings?.bottom, 0),
//   };
// }

export function sizeAddPaddings(size: RectSize, paddings: Paddings) {
  if (checkSize(size)) {
    return {
      width: size.width + convertToNum(paddings.paddingLeft, 0) + convertToNum(paddings.paddingRight, 0),
      height: size.height + convertToNum(paddings.paddingTop, 0) + convertToNum(paddings.paddingBottom, 0),
    };
  }
}

export function rectMinusPaddings(
  rect,
  paddings: Paddings,
) {
  const paddingMap = getPaddings(paddings);
  return {
    x: rect.x + paddingMap.paddingLeft,
    y: rect.y + paddingMap.paddingTop,
    width: rect.width - paddingMap.paddingLeft - paddingMap.paddingRight,
    height: rect.height - paddingMap.paddingTop - paddingMap.paddingBottom,
  };
}

export function rectAddPaddings(rect, paddings: number | {
  paddingLeft?: number;
  paddingRight?: number;
  paddingTop?: number;
  paddingBottom?: number
}) {
  if (!validateRect(rect)) {
    return rect;
  }
  let paddingLeft;
  let paddingRight;
  let paddingTop;
  let paddingBottom;

  if (typeof paddings === 'number' || !paddings) {
    const pad = paddings || 0;
    paddingLeft = pad;
    paddingRight = pad;
    paddingTop = pad;
    paddingBottom = pad;
  } else {
    paddingLeft = paddings.paddingLeft || 0;
    paddingRight = paddings.paddingRight || 0;
    paddingTop = paddings.paddingTop || 0;
    paddingBottom = paddings.paddingBottom || 0;
  }
  return {
    x: rect.x - paddingLeft,
    y: rect.y - paddingTop,
    width: rect.width + paddingLeft + paddingRight,
    height: rect.height + paddingTop + paddingBottom,
  };
}

export function ellipsisText(text: string, font, maxWidth) {
  if (maxWidth === -1) {
    return text;
  }
  const ellipsisStr = '...';
  const eWidth = getTextSize(ellipsisStr, font).width || 0;
  if (eWidth > maxWidth) {
    return '';
  }
  const sWidth = getTextSize(text, font)?.width;
  if (maxWidth > sWidth) {
    return text;
  }
  const w = maxWidth - eWidth;
  let start = 0;
  let end = text.length;
  let cursor = Math.round((start + end) / 2);
  let oldCursor = cursor;
  while (start < end) {
    const { width } = getTextSize(text.substring(0, cursor), font);
    if (width > w) {
      end = cursor - 1;
    } else {
      oldCursor = cursor;
      start = cursor + 1;
    }
    cursor = Math.round((start + end) / 2);
  }
  if (end === 0) {
    if (w > 0) {
      return ellipsisStr;
    }
    return '';
  }
  return text.substring(0, oldCursor) + ellipsisStr;
}

export function buildPath(ctx, points: Array<{ x: number; y: number }>, notNeedBeginPath = false, needClosePath = false) {
  if (points?.[0]) {
    if (!notNeedBeginPath) {
      ctx.beginPath();
    }
    ctx.moveTo(points[0].x, points[0].y);
    for (let i = 1; i < points.length; i++) {
      const p = points[i];
      ctx.lineTo(p.x, p.y);
    }
    if (needClosePath) {
      ctx.closePath();
    }
    return true;
  }
  return false;
}

export function sealPoints(points1, points2, closePath = false) {
  const list = points1.concat(cloneArray(points2).reverse());
  const startPoint = list[0];
  const lastIndex = list.length - 1;
  const endPoint = list[lastIndex];
  if (startPoint && endPoint && closePath) {
    if (!compareObjByKeys(startPoint, endPoint, ['x', 'y'])) {
      list.push({ ...startPoint });
    }
  }
  return list;
}

// eslint-disable-next-line no-unused-vars
export function binarySearch(data: Array<any>, target: any, goToRight: (v1: any, target: any) => 1 | 0 | -1) {
  const array = cloneArray(data);
  const len = array.length;
  let start = 0;
  let end = len - 1;
  let middle = end;
  while (end >= start) {
    middle = Math.floor((end + start) / 2);
    const result = goToRight(array[middle], target);
    if (result > 0) {
      start = middle + 1;
    } else if (result === 0) {
      return { index: middle, value: array[middle] };
    } else {
      end = middle - 1;
    }
  }
}

/**
 * 计算line沿着line的垂线左右移动offset/2所形成的矩形区域
 * @param line
 * @param offset
 */
export function getRectPointsByMoveLine(line: [PrimitivePoint, PrimitivePoint], offset: number) {
  const vector = vectorSub(line[0], line[1]);
  const v = getPerpendicularVector(vector);
  const halfOffset = offset / 2;
  if (checkPoint(v)) {
    const newLine1 = line.map(p => vectorAdd(p, scale(v, halfOffset)));
    const newLine2 = line.map(p => vectorAdd(p, scale(v, -halfOffset)));
    return [newLine1[0], newLine1[1], newLine2[1], newLine2[0]];
  }
}

export function getCtx(canvasDom: HTMLCanvasElement): CanvasRenderingContext2D | null {
  if (canvasDom instanceof HTMLCanvasElement) {
    return canvasDom.getContext('2d');
  }
  return null;
}

export function quadraticBezier(t: number, start: number, end: number, control: number): number {
  return (1 - t) * (1 - t) * start + 2 * t * (1 - t) * control + t * t * end;
}

export function cubicBezier(t: number, start: number, end: number, control1: number, control2: number): number {
  return (1 - t) ** 3 * start + 3 * t * (1 - t) ** 2 * control1 + 3 * t ** 2 * (1 - t) * control2 + t ** 3 * end;
}

export function transformRect(rect: Rect, matrix: Matrix) {
  if (validateRect(rect)) {
    const leftTop = { x: rect.x, y: rect.y };
    const rightBottom = { x: rect.x + rect.width, y: rect.y + rect.height };
    const points = [
      pointMultiplyMatrix(leftTop, matrix),
      pointMultiplyMatrix(rightBottom, matrix),
    ];
    return calculateRect(points);
  }
  return rect;
}

export function clearRect(ctx: CanvasRenderingContext2D, rect: Rect) {
  if (validateRect(rect) && ctx?.clearRect) {
    ctx.save();
    ctx.clearRect(rect.x, rect.y, rect.width, rect.height);
    ctx.restore();
  }
}

export function clipPath(ctx: CanvasRenderingContext2D, pathPoints: Array<PrimitivePoint>, callback: () => void) {
  if (ctx?.clip) {
    ctx.save();
    buildPath(ctx, pathPoints, false, true);
    callback();
    ctx.restore();
  }
}

export function getQuadraticCurvePointByPercent(
  from: PrimitivePoint,
  to: PrimitivePoint,
  controlPoint: PrimitivePoint,
  percent: number,
) {
  if (percent >= 0 && percent <= 1 && checkPoint(from) && checkPoint(to)) {
    return {
      x: quadraticBezier(percent, from.x, to.x, controlPoint.x),
      y: quadraticBezier(percent, from.y, to.y, controlPoint.y),
    };
  }
}
let passiveFlag = false;
try {
  const opts = Object?.defineProperty?.({}, 'passive', {
    get() {
      passiveFlag = true;
    },
  });
  window.addEventListener('testPassive', null, opts);
  window.removeEventListener('testPassive', null, opts);
} catch (e) {}

const buildEventListenerOption = () => {
  const param = { capture: false, passive: false };
  return param;
};

// chromestatus.com/feature/5745543795965952
export function addEventListenerWrapper(
  dom: HTMLElement | { addEventListener: any},
  eventName: string,
  fun: (event: any) => void,
  config = undefined,
) {
  if (typeof dom?.addEventListener === 'function') {
    const param = buildEventListenerOption();
    const type = typeof config;
    if (type === 'boolean') {
      param.capture = config;
    }
    const option = passiveFlag ? param : config;
    dom.addEventListener(eventName, fun, option);
  }
}

export function removeEventListenerWrapper(
  dom: HTMLElement | { removeEventListener: any},
  eventName: string,
  fun: (event: any) => void,
  config = undefined,
) {
  if (typeof dom?.removeEventListener === 'function') {
    const param = buildEventListenerOption();
    const type = typeof config;
    if (type === 'boolean') {
      param.capture = config;
    }
    const option = passiveFlag ? param : config;
    dom.removeEventListener(eventName, fun, option);
  }
}

export function clipDrawRect(ctx, draw: (ctx, ...rest) => void, rect: Rect, ...rest) {
  if (validateRect(rect)) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(rect.x, rect.y, rect.width, rect.height);
    ctx.clip();
  }
  draw(ctx, ...rest);
  if (validateRect(rect)) {
    ctx.restore();
  }
}

export function clipDrawByPath(ctx, draw: (ctx) => void, pathFun: (ctx) => void) {
  if (isFun(pathFun)) {
    ctx.save();
    pathFun(ctx);
    ctx.clip();
    draw(ctx);
    ctx.restore();
  } else {
    draw(ctx);
  }
}

export function getDirectionInRect(rect: Rect, pos: PrimitivePoint) {
  let minKey = 'left';
  if (isInRect(rect, pos.x, pos.y)) {
    const width = rect.width || 1;
    const height = rect.height || 1;
    const map = {
      left: (rect.x - pos.x) / width,
      right: (rect.x + rect.width - pos.x) / width,
      top: (rect.y - pos.y) / height,
      bottom: (rect.y + rect.height - pos.y) / height,
    };
    let min = Infinity;
    Object.keys(map).forEach((key) => {
      const value = Math.abs(map[key]);
      if (value < min) {
        minKey = key;
        min = value;
      }
    });
  }
  return minKey;
}

/**
 * @description 根据maxWidth获取text的自动换行信息;参考了z-render的实现
 * @param text 需要自动换行的文字
 * @param font FONT
 * @param maxWidth 文字最大宽度，不包括margin,padding
 * @param isBreakAll 为true，表示会强制单词内换行
 * @returns {}
 */
export function getWrapTextInfo(text: string, font: string, maxWidth: number, isBreakAll = true) {
  const lines: string[] = [];
  const linesWidths: number[] = [];
  // currentWord, currentWordWidth只有 isBreakAll === false时会用到
  let currentWord = ''; // isBreakAll === false 时，要考虑单词的情况
  let currentWordWidth = 0; // 当前单词的宽度

  let currentLine = ''; // 当前行的文字内容，每次遍历不一定变化： isBreakAll === false时只有当currentWord处理完成后，才会变化
  let accumWidth = 0; // 当前行的文字的宽度：每次遍历都会变化
  for (let index = 0; index < text.length; index++) {
    const ch = text[index];
    const chWidth = getTextWidth(ch, font);
    if (ch === '\n') {
      if (currentWord) {
        currentLine += currentWord;
      }
      lines.push(currentLine);
      linesWidths.push(accumWidth);
      currentLine = '';
      currentWord = '';
      currentWordWidth = 0;
      accumWidth = 0;
      continue;
    }

    // 当前字符直接超宽
    if (chWidth >= maxWidth) {
      // 极端情况，'iW'i没有超宽，W超宽
      if (currentLine || currentWord) {
        currentLine += currentWord;
        lines.push(currentLine);
        linesWidths.push(accumWidth);
        currentLine = '';
        currentWord = '';
        currentWordWidth = 0;
        accumWidth = 0;
      }
      lines.push(ch);
      linesWidths.push(chWidth);
      continue;
    }

    if (isBreakAll) {
      if (accumWidth + chWidth > maxWidth) {
        lines.push(currentLine);
        linesWidths.push(accumWidth);
        currentLine = ch;
        accumWidth = chWidth;
        continue;
      }
      currentLine += ch;
      accumWidth += chWidth;
    } else {
      const isBreakCh = !isAlphabeticLetter(ch) || ',&?/;] '.includes(ch);

      if (accumWidth + chWidth > maxWidth) {
        // 行以currentWord开头，并且超长了
        if (!currentLine) {
          lines.push(currentWord);
          linesWidths.push(accumWidth);
          currentWord = ch;
          currentWordWidth = chWidth;
          accumWidth = chWidth;
        } else  {
          // 处置之前的行
          lines.push(currentLine);
          currentLine = '';
          linesWidths.push(accumWidth - currentWordWidth);

          if (isBreakCh) {
            currentLine = currentWord + ch;
            accumWidth = currentWordWidth + chWidth;

            currentWord = '';
            currentWordWidth = 0;
          } else {
            accumWidth = currentWordWidth;
            currentWord += ch;
            currentWordWidth += chWidth;
          }
        }
        continue;
      }

      if (isBreakCh) {
        currentLine += (currentWord + ch);
        accumWidth += chWidth;
        currentWord = '';
        currentWordWidth = 0;
      } else {
        // 特殊相等情况处理
        if ((currentWordWidth + chWidth) === maxWidth) {
          if (currentLine) {
            lines.push(currentLine);
            linesWidths.push(accumWidth - currentWordWidth);
          }
          lines.push(currentWord + ch);
          linesWidths.push(currentWordWidth + chWidth);
          currentLine = '';
          accumWidth = 0;
          currentWord = '';
          currentWordWidth = 0;
          continue;
        }
        currentWord += ch;
        currentWordWidth += chWidth;
        accumWidth += chWidth;
      }
    }
  }

  if (currentLine || currentWord) {
    lines.push(currentLine + currentWord);
    linesWidths.push(accumWidth);
  }

  return {
    lines,
    linesWidths,
  };
}


/**
 * @description 传入字符是否是字母
 * @param ch 单个字符
 * @returns boolean
 */
function isAlphabeticLetter(ch: string): boolean {
  // Unicode Character Ranges
  // https://jrgraphix.net/research/unicode_blocks.php
  // The following ranges may not cover all letter ranges but only the more
  // popular ones. Developers could make pull requests when they find those
  // not covered.
  const code = ch.charCodeAt(0);
  return (code >= 0x20 && code <= 0x24F) // Latin
        || (code >= 0x370 && code <= 0x10FF) // Greek, Coptic, Cyrilic, and etc.
        || (code >= 0x1200 && code <= 0x13FF) // Ethiopic and Cherokee
        || (code >= 0x1E00 && code <= 0x206F); // Latin and Greek extended
}

export function setDomVisible(dom: HTMLElement, visible = false): void {
  if (dom?.style) {
    if (visible && dom.style.display !== 'block') {
      dom.style.display = 'block';
      return;
    }
    if (!visible && dom.style.display !== 'none') {
      dom.style.display = 'none';
    }
  }
}

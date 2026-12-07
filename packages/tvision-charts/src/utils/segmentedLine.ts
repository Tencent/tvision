import type PointInfo from '../interface/pointInfo';
import type Rect from '../interface/Rect';

export const MIN_SEGMENTED_POINTS = 250_000;
const TILE_PIXELS = 2;

function lowerBoundX(points: PointInfo[], x: number) {
  let left = 0;
  let right = points.length;
  while (left < right) {
    const middle = (left + right) >>> 1;
    if (points[middle].point.x < x) left = middle + 1;
    else right = middle;
  }
  return left;
}

export function drawSegmentedLine(
  ctx: CanvasRenderingContext2D,
  points: PointInfo[],
  lineWidth: number,
  clip: Rect | null,
  draw: (points: PointInfo[], clip: Rect) => void,
) {
  if (points.length < MIN_SEGMENTED_POINTS || !ctx.getTransform
    || ctx.globalCompositeOperation !== 'source-over' || ctx.getLineDash?.().length
    || ctx.shadowBlur || ctx.shadowOffsetX || ctx.shadowOffsetY || (ctx.filter && ctx.filter !== 'none')) return false;

  const { a: scaleX, b, c, d: scaleY, e: offsetX, f: offsetY } = ctx.getTransform();
  if (b || c || !(scaleX > 0) || !(scaleY > 0)) return false;
  const rect = clip ?? {
    x: -offsetX / scaleX,
    y: -offsetY / scaleY,
    width: ctx.canvas.width / scaleX,
    height: ctx.canvas.height / scaleY,
  };
  const start = Math.max(0, rect.x * scaleX + offsetX);
  const end = Math.min(ctx.canvas.width, (rect.x + rect.width) * scaleX + offsetX);
  if (!Number.isFinite(start) || !Number.isFinite(end) || !(rect.height > 0)
    || end - start <= TILE_PIXELS) return false;

  let previousX = -Infinity;
  for (const { point } of points) {
    if (!Number.isFinite(point.x) || !Number.isFinite(point.y) || point.x < previousX) return false;
    previousX = point.x;
  }
  if (points[0].point.x === previousX) return false;

  // When both edges advance along X, a miter reaches at most half a stroke
  // width horizontally. Square caps can extend by sqrt(2) times that distance.
  // Pixel-aligned clips prevent the overlap from being blended twice.
  const capReach = ctx.lineCap === 'square' ? Math.SQRT2 : 1;
  const padding = (lineWidth || ctx.lineWidth) * capReach / 2 + 2 / scaleX;
  const rightEdge = (end - offsetX) / scaleX;
  let left = (start - offsetX) / scaleX;
  let edge = (Math.floor(start / TILE_PIXELS) + 1) * TILE_PIXELS;
  while (left < rightEdge) {
    const right = edge < end ? (edge - offsetX) / scaleX : rightEdge;
    const from = Math.max(0, lowerBoundX(points, left - padding) - 1);
    const to = Math.min(points.length, lowerBoundX(points, right + padding) + 1);
    if (to - from >= 2) draw(points.slice(from, to), { ...rect, x: left, width: right - left });
    left = right;
    edge += TILE_PIXELS;
  }
  return true;
}

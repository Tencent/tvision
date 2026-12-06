export const segmentExperiment = { enabled: false, batches: [] };
const tilePixels = 8;
let replaying = false;

function lowerBound(points, x) {
  let left = 0;
  let right = points.length;
  while (left < right) {
    const middle = (left + right) >>> 1;
    if (points[middle].point.x < x) left = middle + 1;
    else right = middle;
  }
  return left;
}

export function segmentedStroke(ctx, points, clip, lineWidth, eligible, draw) {
  if (!segmentExperiment.enabled || replaying || !eligible || !points || points.length < 50_000) return false;
  const { a: scale, e: offset, b, c, d, f } = ctx.getTransform();
  if (b || c || scale <= 0 || d <= 0) throw new Error('Unsupported segmented layout');
  const rect = clip ?? { x: -offset / scale, y: -f / d, width: ctx.canvas.width / scale, height: ctx.canvas.height / d };
  for (let index = 1; index < points.length; index++) {
    if (points[index - 1].point.x > points[index].point.x) throw new Error('Polyline is not monotone in x');
  }

  const start = rect.x;
  const end = start + rect.width;
  const firstPixel = start * scale + offset;
  const lastPixel = end * scale + offset;
  const seams = [];
  for (let pixel = (Math.floor(firstPixel / tilePixels) + 1) * tilePixels; pixel < lastPixel; pixel += tilePixels) {
    seams.push(pixel);
  }
  const boundaries = [start, ...seams.map(pixel => (pixel - offset) / scale), end];
  // Overlap by the maximum reach of a join. Disjoint, pixel-aligned clips ensure
  // that a shared segment is blended only once, even for translucent strokes.
  const joinReach = ctx.lineJoin === 'miter' ? ctx.miterLimit : 1;
  const padding = (lineWidth || ctx.lineWidth) * joinReach / 2 + 2 / scale;
  let largestPath = 0;
  let strokes = 0;
  replaying = true;
  try {
    for (let index = 1; index < boundaries.length; index++) {
      const left = boundaries[index - 1];
      const right = boundaries[index];
      const lo = Math.max(0, lowerBound(points, left - padding) - 1);
      const hi = Math.min(points.length, lowerBound(points, right + padding) + 1);
      if (hi - lo < 2) continue;
      largestPath = Math.max(largestPath, hi - lo);
      strokes++;
      draw(points.slice(lo, hi), { ...rect, x: left, width: right - left });
    }
  } finally {
    replaying = false;
  }
  segmentExperiment.batches.push({ vertices: points.length, strokes, largestPath, seams });
  return true;
}

import { describe, expect, it, vi } from 'vitest';
import type PointInfo from '../../interface/pointInfo';
import { drawSegmentedLine } from '../segmentedLine';

const points = Array.from({ length: 250_000 }, (_, index) => ({
  point: { x: index * 12 / 249_999, y: index % 2 },
}) as PointInfo);

function context(overrides: Partial<CanvasRenderingContext2D> = {}) {
  return {
    globalCompositeOperation: 'source-over',
    getTransform: () => ({ a: 2, b: 0, c: 0, d: 2, e: 0, f: 0 }),
    canvas: { width: 24, height: 12 },
    lineJoin: 'round',
    lineWidth: 1,
    ...overrides,
  } as CanvasRenderingContext2D;
}

describe('大规模实线分段绘制', () => {
  it('对齐设备像素裁剪，每个接缝两侧保留相邻顶点', () => {
    const draw = vi.fn();
    const clip = { x: 0.5, y: 1, width: 11, height: 3 };
    expect(drawSegmentedLine(context(), points, 1, clip, draw)).toBe(true);
    const clips = draw.mock.calls.map(([, bounds]) => bounds);
    expect(clips).toHaveLength(12);
    expect(clips[0]).toEqual({ x: 0.5, y: 1, width: 0.5, height: 3 });
    expect(clips.at(-1)).toEqual({ x: 11, y: 1, width: 0.5, height: 3 });
    const paths = draw.mock.calls.map(([segment]) => segment as PointInfo[]);
    for (let index = 1; index < clips.length; index++) {
      const seam = clips[index].x;
      expect(seam).toBe(index);
      expect(clips[index - 1].x + clips[index - 1].width).toBe(seam);
      expect(paths[index - 1].at(-1).point.x).toBeGreaterThan(seam);
      expect(paths[index][0].point.x).toBeLessThan(seam);
    }
    expect(paths[0][0]).toBe(points[0]);
    expect(paths.at(-1).at(-1)).toBe(points.at(-1));
  });

  it('保留小路径、非单调坐标和复杂合成的原有绘制路径', () => {
    const draw = vi.fn();
    const nonMonotone = [...points.slice(0, -1), points[0]];
    expect(drawSegmentedLine(context(), points.slice(0, 10), 1, null, draw)).toBe(false);
    expect(drawSegmentedLine(context(), nonMonotone, 1, null, draw)).toBe(false);
    expect(drawSegmentedLine(context({ globalCompositeOperation: 'copy' }), points, 1, null, draw)).toBe(false);
    expect(draw).not.toHaveBeenCalled();
  });
});

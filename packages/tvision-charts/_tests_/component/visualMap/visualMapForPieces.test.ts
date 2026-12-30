// @vitest-environment jsdom
import { describe, expect, test, vi } from 'vitest';
import { createCanvasContext, mockChartTextHeight } from '@tvision-charts/_tests_/support/chartHarness';
import VisualMapForPieces from '@tvision-charts/src/component/visualMap/visualMapForPieces';

describe('分段 VisualMap', () => {
  test.each([
    [-1, 'blue'], [0, 'orange'], [2, 'red'], [9, 'orange'], [10, undefined],
  ])('按边界和配置顺序为 %s 取色', (value, expected) => {
    const visualMap = new VisualMapForPieces();
    visualMap.setVisualMapParam({
      pieces: [
        { color: 'unused' },
        { lt: 0, color: 'blue' },
        { eq: 2, color: 'red' },
        { gte: 0, lt: 10, color: 'orange' },
      ],
    });

    expect(visualMap.calculateColor(value)).toBe(expected);
  });

  test('可见时绘制图例并卸下画布状态，隐藏时跳过绘制', () => {
    const visualMap = new VisualMapForPieces();
    const drawLegend = vi.spyOn(visualMap.tableRender, 'draw').mockImplementation(() => {});
    const ctx = { save: vi.fn(), restore: vi.fn() };

    visualMap.setVisible(false);
    visualMap.draw(ctx);
    expect(drawLegend).not.toHaveBeenCalled();

    visualMap.setVisible(true);
    visualMap.draw(ctx);
    expect(drawLegend).toHaveBeenCalledExactlyOnceWith(ctx);
    expect(ctx.save).toHaveBeenCalledBefore(drawLegend);
    expect(ctx.restore).toHaveBeenCalledAfter(drawLegend);
  });
});

describe('分段视觉映射图例绘制', () => {
  test('按配置顺序绘制色块和标签，隐藏时跳过绘制', () => {
    const context = createCanvasContext();
    const getContext = vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(context as unknown as CanvasRenderingContext2D);
    const metrics = mockChartTextHeight();
    try {
      const visualMap = new VisualMapForPieces();
      visualMap.setVisualMapParam({
        textStyle: { color: '#333333', fontSize: '12px' },
        pieces: [
          { gte: 5, color: '#d54941', label: '高', textStyle: { color: '#555555', fontSize: '14px' } },
          { lt: 5, color: '#0052d9', label: '低' },
        ],
      });
      const container = { x: 10, y: 20, height: 260, width: 200 };
      visualMap.calculateLayout(container);
      const bounds = visualMap.getRect();
      expect(bounds.x).toBe(container.x);
      expect(bounds.y + bounds.height).toBeCloseTo(container.y + container.height);
      const canvas = Object.assign(context, { fillStyle: '' });
      const colors: string[] = [];
      context.fill.mockImplementation(() => { colors.push(canvas.fillStyle); });
      visualMap.draw(canvas);
      expect(colors).toEqual(['#d54941', '#0052d9']);
      expect(context.fillText.mock.calls.map(([label]) => label)).toEqual(['高', '低']);
      visualMap.setVisible(false);
      context.fill.mockClear();
      visualMap.draw(canvas);
      expect(context.fill).not.toHaveBeenCalled();
    } finally {
      metrics.mockRestore();
      getContext.mockRestore();
    }
  });
});

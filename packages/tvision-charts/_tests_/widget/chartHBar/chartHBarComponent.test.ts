// @vitest-environment jsdom
import { afterEach, describe, expect, test, vi } from 'vitest';
import { createChartHarness, mockChartTextHeight } from '@tvision-charts/_tests_/support/chartHarness';
import ChartHBar from '@tvision-charts/src/widget/chartHBar/chartHBar';
import TooltipHandler from '@tvision-charts/src/widget/chartHBar/TooltipHandler';
import { dispatchHBarScrollEvent } from '@tvision-charts/src/widget/chartHBar/hbarScrollDispatcher';

describe('磁盘横条图滚动与命中', () => {
  let harness: ReturnType<typeof createChartHarness> | undefined;
  afterEach(() => {
    harness?.dispose();
    harness = undefined;
  });

  test('可滚动行重绘时保留逻辑命中位置，并返回可见行的提示和点击信息', () => {
    const metrics = mockChartTextHeight();
    try {
      harness = createChartHarness('HBar');
      const { chart, context } = harness;
      const categories = Array.from({ length: 14 }, (_, index) => `磁盘 ${index}`);
      const options = {
        animation: false,
        title: { show: true, text: '磁盘使用情况' },
        xAxis: { type: 'value' as const, unit: 'GB', formatter: (value: number) => `${value} GB` },
        yAxis: { type: 'category' as const, data: categories, description: categories.map(name => `${name} 的使用率`) },
        hBar: { virtualScroll: { enabled: true, showScrollbar: true, mouseWheel: true } },
        series: categories.map((name, index) => ({
          type: 'HBar' as const, name, names: ['已用', '缓存'], data: [index + 1, 2], maxData: [index + 4, 4],
        })),
      };
      chart.setOption(options, 'tvision');
      chart.eventHandler.batchRun();
      const bars = chart.dataContainer.getPipelines().filter((item): item is ChartHBar => item instanceof ChartHBar);
      expect(bars).toHaveLength(1);
      const [bar] = bars;
      bar.draw(context);
      const scroll = bar.getScrollView();
      expect(scroll).not.toBeNull();
      const rects = bar.getHBarRects();
      expect(rects.length).toBeGreaterThan(0);
      const first = rects[0];
      const { x, y, width, height } = first.rect;
      const point = { x: x + width / 2, y: y + height / 2 };
      expect(bar.getHitRect(point)).toBe(first);
      expect(bar.getHitRect({ x: point.x, y: 399 })).toBeNull();

      const tooltip = vi.fn();
      const handler = new TooltipHandler();
      expect(handler.concert(bars)).toBe(true);
      handler.showTooltip(bars, { point, handleTooltip: tooltip });
      expect(tooltip).toHaveBeenCalledWith(point, [{ title: first.title, items: [
        expect.objectContaining({ dataIndex: 0, seriesType: 'hbar', maxValue: first.maxValue }),
      ] }]);

      const onClick = vi.fn();
      chart.on('click', 'bar', onClick);
      try {
        chart.handleMouseClickListener({ offsetX: point.x, offsetY: point.y, stopPropagation: vi.fn() });
        expect(onClick).toHaveBeenCalledWith(expect.objectContaining({ lineData: first, type: 'hbar' }));
      } finally {
        chart.off('click', onClick);
      }

      scroll.setViewLeftTop({ x: 0, y: 80 });
      bar.draw(context);
      expect(bar.getHBarRects()).toHaveLength(rects.length);
      expect(bar.getHitRect(point)).toMatchObject({ seriesName: categories[2] });
      expect(bar.toLogicPoint(point).y).toBeCloseTo(point.y + 80);
      expect(context.clip).toHaveBeenCalled();
    } finally {
      metrics.mockRestore();
    }
  });

  test('滚轮只在视口内消费，拖拽和移出事件正常转发', () => {
    const scroll = {
      getRect: () => ({ x: 10, y: 10, width: 100, height: 100 }),
      onMouseWheel: vi.fn(), onMouseDown: vi.fn(), onMouseMove: vi.fn(), onMouseUp: vi.fn(),
      updateScrollbarHover: vi.fn(), clearScrollbarHover: vi.fn(),
    };
    const pipelines = [null, { getScrollView: () => null }, { getScrollView: () => scroll }];
    const inside = { offsetX: 30, offsetY: 40 };
    const outside = { offsetX: 1, offsetY: 1 };
    expect(dispatchHBarScrollEvent([], 'wheel', inside)).toBe(false);
    expect(dispatchHBarScrollEvent(pipelines, 'wheel', outside)).toBe(false);
    expect(dispatchHBarScrollEvent(pipelines, 'wheel', inside)).toBe(true);
    expect(scroll.onMouseWheel).toHaveBeenCalledExactlyOnceWith(inside);
    dispatchHBarScrollEvent(pipelines, 'down', inside);
    dispatchHBarScrollEvent(pipelines, 'move', inside);
    dispatchHBarScrollEvent(pipelines, 'up', inside);
    dispatchHBarScrollEvent(pipelines, 'leave', outside);
    expect(scroll.onMouseDown).toHaveBeenCalledWith(inside);
    expect(scroll.onMouseMove).toHaveBeenCalledWith(inside);
    expect(scroll.updateScrollbarHover).toHaveBeenCalledWith({ x: 30, y: 40 });
    expect(scroll.onMouseUp.mock.calls).toEqual([[inside], [outside]]);
    expect(scroll.clearScrollbarHover).toHaveBeenCalledOnce();
  });
});

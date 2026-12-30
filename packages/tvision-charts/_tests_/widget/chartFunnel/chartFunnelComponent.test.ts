// @vitest-environment jsdom
import { afterEach, describe, expect, test, vi } from 'vitest';
import type { FunnelSeriesOption } from '@tvision-charts/src/export/series/funnel';
import { createChartHarness, mockChartTextHeight } from '@tvision-charts/_tests_/support/chartHarness';
import { ChartFunnel } from '@tvision-charts/src/widget/chartFunnel/chartFunnel';
import ChartFunnelGroup from '@tvision-charts/src/widget/chartFunnel/chartFunnelGroup';
import TooltipHandler from '@tvision-charts/src/widget/chartFunnel/TooltipHandler';

describe('漏斗图布局、提示和动画', () => {
  let harness: ReturnType<typeof createChartHarness> | undefined;
  afterEach(() => {
    harness?.dispose();
    harness = undefined;
  });

  function renderFunnel(options: Partial<FunnelSeriesOption> = {}) {
    harness = createChartHarness('funnel');
    const { chart, context } = harness;
    chart.setOption({
      animation: false,
      series: [{ type: 'funnel', data: [{ name: '购买', value: 25 }, { name: '浏览', value: 100 }, { name: '下单', value: 50 }], ...options }],
    }, 'tvision');
    chart.eventHandler.batchRun();
    const group = chart.dataContainer.getPipelines().find((item): item is ChartFunnelGroup => item instanceof ChartFunnelGroup);
    expect(group).toBeDefined();
    group.calculateItemPos();
    return { group, children: group.children as ChartFunnel[], context };
  }

  test('按数值排序，绘制转化率并在隐藏步骤后按可见步骤重新计算', () => {
    const metrics = mockChartTextHeight();
    try {
      const formatter = vi.fn(value => `转化 ${value}%`);
      const { group, children, context } = renderFunnel({
        gap: 10, minSize: '10%', label: { color: 'auto' },
        conversion: { show: true, labelLine: { show: true }, label: { formatter } },
      });
      expect(children.map(child => child.getName())).toEqual(['浏览', '下单', '购买']);
      expect(children.map(child => child.getPercent())).toEqual([100, 50, 50]);
      context.fillText.mockClear();
      group.draw(context);
      expect(formatter.mock.calls.map(([percent]) => percent)).toEqual([50, 50]);
      expect(context.fillText.mock.calls.map(([text]) => text)).toContain('转化 50%');

      children[1].setVisible(false, false);
      group.calculateItemPos();
      expect(children[1].getFinalPointsCoordinates()).toEqual([]);
      expect(children[2].getPercent()).toBe(25);
      expect(children[2].getFinalPointsCoordinates()[0].y).toBeGreaterThan(children[0].getFinalPointsCoordinates()[3].y);
    } finally {
      metrics.mockRestore();
    }
  });

  test('悬停命中返回对应阶段并退出上一阶段，结束时恢复标签字体', () => {
    const { group, children, context } = renderFunnel();
    const handler = new TooltipHandler();
    const callback = vi.fn();
    const [first, second] = children;
    const point = (item: ChartFunnel) => {
      const vertices = item.getFinalPointsCoordinates();
      return {
        x: vertices.reduce((sum, vertex) => sum + vertex.x, 0) / vertices.length,
        y: vertices.reduce((sum, vertex) => sum + vertex.y, 0) / vertices.length,
      };
    };
    expect(handler.concert([group])).toBe(false);
    expect(handler.concert(children)).toBe(true);
    first.setTextStyle({ color: '#333333', fontSize: 12 });
    first.setEmphasisTextStyle({ fontSize: 20 });
    first.setAnimation(true);
    try {
      handler.showTooltip(children, { point: point(first), handleTooltip: callback });
      expect(callback).toHaveBeenLastCalledWith(point(first), [{ items: [expect.objectContaining({ name: '浏览', value: 100 })] }]);
      expect(first.getIsHover()).toBe(true);
      first.textZoomAnimation.done();
      expect(first.runningLabelSize).toBe(20);
      first.draw(context, group);

      handler.showTooltip(children, { point: point(second), handleTooltip: callback });
      expect(first.getIsHover()).toBe(false);
      expect(second.getIsHover()).toBe(true);
      first.textZoomAnimation.done();
      expect(first.runningLabelSize).toBe(12);

      const outside = { x: -1, y: -1 };
      handler.showTooltip(children, { point: outside, handleTooltip: callback });
      expect(callback).toHaveBeenLastCalledWith(outside, []);
      expect(second.getIsHover()).toBe(false);
    } finally {
      first.textZoomAnimation?.cancel();
    }
  });

  test('阶段尺寸变化向图表事件系统报告对应轴，重复值不触发重绘', () => {
    const { children: [first] } = renderFunnel();
    const dispatch = vi.spyOn(first.eventHandler, 'dispatchPropertyChangeEvent');
    first.setWidth('20');
    first.setHeight('30');
    first.setWidth(20);
    first.setHeight(30);
    expect(dispatch).toHaveBeenCalledTimes(2);
    expect(dispatch).toHaveBeenNthCalledWith(1, { type: 'width', source: first });
    expect(dispatch).toHaveBeenNthCalledWith(2, { type: 'height', source: first });
  });

  test('尺寸变化时从上一帧插值，移除阶段后不再参与绘制', () => {
    const { group, children } = renderFunnel();
    const [first, second] = children;
    const before = first.getCurrentPointsCoordinates()[0].x;
    group.setAnimation(true);
    group.setWidth(group.width / 2);
    group.setHeight(group.height + 20);
    group.calculateItemPos();
    const final = first.getFinalPointsCoordinates()[0].x;
    const animation = group.animation;
    try {
      expect(final).not.toBeCloseTo(before);
      animation.core.callback(150);
      expect(first.getCurrentPointsCoordinates()[0].x).toBeCloseTo((before + final) / 2);
      animation.done();
      expect(first.getCurrentPointsCoordinates()[0].x).toBeCloseTo(final);
      const destroy = vi.spyOn(second, 'destroy');
      group.removes([second]);
      expect(group.children).not.toContain(second);
      expect(destroy).toHaveBeenCalledOnce();
    } finally {
      animation.cancel();
    }
  });
});

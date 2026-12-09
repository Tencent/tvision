// @vitest-environment jsdom
import { afterEach, describe, expect, test, vi, beforeEach } from 'vitest';
import Animation from '../../../animation/animation';
import { isIntersect } from '../../../utils/drawUtil';
import { createChartHarness, mockChartTextHeight } from '../../../../tests/support/chartHarness';
import ChartWordcloud from '../chartWordcloud';
import TooltipHandler from '../TooltipHandler';

describe('词云布局、提示和动画', () => {
  let harness: ReturnType<typeof createChartHarness> | undefined;
  afterEach(() => {
    harness?.dispose();
    harness = undefined;
    vi.restoreAllMocks();
  });

  function renderCloud(
    options: { openAdaptive?: boolean; openSingleColor?: boolean; calculateFromCenter?: boolean } = {},
    data = [{ name: '接口', value: 10 }, { name: '温度', value: 25 }, { name: '资源', value: 15 }],
  ) {
    harness = createChartHarness('wordcloud');
    const { chart, context } = harness;
    chart.setOption({ animation: false, series: [{ type: 'wordcloud', data, ...options }] }, 'tvision');
    chart.eventHandler.batchRun();
    const cloud = chart.dataContainer.getPipelines().find((item): item is ChartWordcloud => item instanceof ChartWordcloud);
    expect(cloud).toBeDefined();
    return { context, cloud };
  }

  test('自适应重新排布词语，同色配置下词框不重叠并保持在画布内', () => {
    const metrics = mockChartTextHeight();
    try {
      const { cloud, context } = renderCloud({ openAdaptive: true, openSingleColor: true, calculateFromCenter: true });
      cloud.width = 125;
      cloud.height = 90;
      const canvas = Object.assign(context, { font: '' });
      context.measureText.mockImplementation(text => ({ width: String(text).length * Number(canvas.font.match(/([\d.]+)px/)?.[1] ?? 12) }));
      context.fillText.mockClear();
      cloud.draw(canvas);
      expect(cloud.data.map(word => word.value)).toEqual([25, 15, 10]);
      expect(new Set(cloud.data.map(word => word.color)).size).toBe(1);
      expect(context.fillText.mock.calls.map(([name]) => name)).toEqual(['温度', '资源', '接口']);
      cloud.data.forEach((word, index) => {
        expect(word.x).toBeGreaterThanOrEqual(0);
        expect(word.y).toBeGreaterThanOrEqual(0);
        expect(word.x + word.width).toBeLessThanOrEqual(cloud.width);
        expect(word.y + word.height).toBeLessThanOrEqual(cloud.height);
        expect(cloud.data.slice(index + 1).some(other => isIntersect(word, other))).toBe(false);
      });
    } finally {
      metrics.mockRestore();
    }
  });

  test('提示命中已绘制词语，覆盖层取消或鼠标移出时不出提示', () => {
    const metrics = mockChartTextHeight();
    try {
      const { cloud, context } = renderCloud();
      cloud.draw(context);
      const word = cloud.data[0];
      const point = { x: word.x + word.width / 2, y: word.y + word.height / 2 };
      const handler = new TooltipHandler();
      const tooltip = vi.fn();
      expect(handler.concert([cloud])).toBe(true);
      expect(handler.concert([])).toBe(false);
      handler.showTooltip([cloud], { point, handleTooltip: tooltip });
      expect(tooltip).toHaveBeenCalledWith(point, expect.arrayContaining([
        { items: [expect.objectContaining({ name: word.name, value: word.value, seriesType: 'wordcloud' })] },
      ]));
      cloud.draw(context);
      handler.showTooltip([cloud], { point, handleTooltip: tooltip, isCancel: true });
      handler.showTooltip([cloud], { point: { x: -5, y: -5 }, handleTooltip: tooltip });
      expect(tooltip).toHaveBeenCalledOnce();
    } finally {
      metrics.mockRestore();
    }
  });

  test('重启动画时取消旧动画，完成后词语按完整尺寸绘制', () => {
    const metrics = mockChartTextHeight();
    try {
      const { cloud, context } = renderCloud();
      const canvas = Object.assign(context, { font: '' });
      context.measureText.mockImplementation(text => ({ width: String(text).length * Number(canvas.font.match(/([\d.]+)px/)?.[1] ?? 12) }));
      cloud.draw(canvas);
      const fullWidth = cloud.data[0].width;
      const phases: Animation[] = [];
      vi.spyOn(Animation.prototype, 'run').mockImplementation(function (this: Animation) { phases.push(this); });
      cloud.setAnimation(true);
      cloud.beginAnimation(true);
      cloud.beginAnimation(true);
      expect(phases).toHaveLength(2);
      expect(phases[0].hasDone()).toBe(true);
      const active = phases[1];
      active.core.callback(active.core.millisecond / 2);
      cloud.draw(canvas);
      const animatedWidth = cloud.data[0].width;
      active.done();
      cloud.draw(canvas);
      expect(animatedWidth).toBeLessThan(fullWidth);
      expect(cloud.data[0].width).toBeCloseTo(fullWidth);
    } finally {
      metrics.mockRestore();
    }
  });

  describe('[wordcloud-tooltip-duplicate] 一个词语只产生一条提示数据', () => {
    let verifyDefect: () => void;

    beforeEach(() => {
      const metrics = mockChartTextHeight();
      try {
        const { cloud, context } = renderCloud();
        cloud.draw(context);
        const word = cloud.data[0];
        const handleTooltip = vi.fn();
        new TooltipHandler().showTooltip([cloud], { point: { x: word.x + 1, y: word.y + 1 }, handleTooltip });
        expect(handleTooltip).toHaveBeenCalledOnce();
        const observed = handleTooltip.mock.lastCall[1];
        verifyDefect = () => {
          expect(observed).toHaveLength(1);
        };
      } finally {
        metrics.mockRestore();
      }
    });

    test('场景准备与正常行为', () => {
      expect(verifyDefect).toThrowError(expect.objectContaining({ name: 'AssertionError' }));
    });

    test.fails('目标缺陷断言', () => {
      verifyDefect();
    });
  });
});

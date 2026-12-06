// @vitest-environment jsdom
import { afterEach, describe, expect, test, vi } from 'vitest';
import type { GaugeSeriesOption } from '../../../export/series/gauge';
import { createChartHarness, mockChartTextHeight } from '../../../../tests/support/chartHarness';
import { ChartGauge } from '../chartGauge';

describe('仪表盘绘制', () => {
  let harness: ReturnType<typeof createChartHarness> | undefined;
  afterEach(() => {
    harness?.dispose();
    harness = undefined;
  });

  function renderGauge(option: Partial<GaugeSeriesOption> = {}) {
    harness = createChartHarness('gauge');
    const { chart, context } = harness;
    chart.setOption({
      animation: false,
      series: [{ type: 'gauge', data: [{ name: '指标', value: 75 }], ...option }],
    }, 'tvision');
    chart.eventHandler.batchRun();
    const gauges = chart.dataContainer.getPipelines().filter((item): item is ChartGauge => item instanceof ChartGauge);
    expect(gauges.length).toBeGreaterThan(0);
    return { context, gauges, gauge: gauges[0] };
  }

  test('根据阈值选择进度色，并绘制格式化刻度、标题及单位', () => {
    const metrics = mockChartTextHeight();
    try {
      const valueFormat = vi.fn(value => `读数 ${value}`);
      const tickFormat = vi.fn(value => `刻度 ${value}`);
      const options = {
        min: 0, max: 100, thresholds: [50], background: '#eeeeee', startAngle: -180, endAngle: 0,
        axisLine: { width: 4, gapWidth: '3%', lineStyle: { color: ['#0052d9', '#d54941'] } },
        axisLabel: { show: true, color: '#333333', fontSize: 12, formatter: tickFormat },
        title: { fontSize: 14, color: '#222222' },
        detail: { formatter: valueFormat, unit: 'ms', textStyle: { fontSize: 24, color: '#202020' } },
      };
      const { gauge, context } = renderGauge(options);
      context.fillText.mockClear();
      const paint = Object.assign(context, { fillStyle: '' });
      const fills: string[] = [];
      context.fill.mockImplementation(() => { fills.push(paint.fillStyle); });
      gauge.draw(context);

      expect(gauge.getAngle()).toBeCloseTo(135);
      expect(fills.at(-1)).toBe('#d54941');
      expect(valueFormat).toHaveBeenCalledWith(75);
      expect(tickFormat.mock.calls.map(([tick]) => tick)).toEqual(expect.arrayContaining([0, 50, 100]));
      const texts = context.fillText.mock.calls.map(([text]) => text);
      expect(texts).toEqual(expect.arrayContaining(['读数 75', 'ms', '指标', '刻度 50']));
    } finally {
      metrics.mockRestore();
    }
  });

  test('钳制值域两端，关闭标题、详情和刻度轴后仍绘制表盘', () => {
    const { gauge, context } = renderGauge({
      min: 10, max: 50, radius: ['90%'],
      title: { show: false }, detail: { show: false }, axisLine: { show: false },
    });
    gauge.setRadiusInner('65%');
    context.fillText.mockClear();
    context.arc.mockClear();
    gauge.setValue(5);
    gauge.draw(context);
    expect(gauge.getAngle()).toBe(0);
    gauge.setValue(80);
    gauge.draw(context);
    expect(gauge.getAngle()).toBeGreaterThan(0);
    expect(context.arc).toHaveBeenCalled();
    expect(context.fillText).not.toHaveBeenCalled();
    gauge.setValue(NaN);
    expect(gauge.getValue()).toBe('-');
  });

  test.fails('[gauge-zero-span-angle] 相同的最小值和最大值不会生成 NaN 弧度', () => {
    const { gauge, context } = renderGauge({ min: 10, max: 10, data: [{ value: 10 }] });
    gauge.draw(context);
    expect(Number.isFinite(gauge.getAngle())).toBe(true);
  });
});

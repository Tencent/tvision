// @vitest-environment jsdom
import { afterEach, describe, expect, test } from 'vitest';
import { createChartHarness } from '@tvision-charts/_tests_/support/chartHarness';
import type Chart from '@tvision-charts/src/chart';

type ChartOptions = Parameters<Chart['setOption']>[0];

function axes(categories: string[]) {
  return { xAxis: { type: 'category', data: categories }, yAxis: { type: 'value' } };
}

const chartCases = [
  { type: 'line', geometry: axes(['A', 'B']), data: [1, 2], next: [3, 5] },
  { type: 'bar', geometry: axes(['A', 'B']), data: [1, 2], next: [3, 5] },
  {
    type: 'HBar',
    geometry: { xAxis: { type: 'value' }, yAxis: { type: 'category', data: ['A', 'B'] } },
    data: [1, 2],
    next: [3, 5],
  },
  {
    type: 'heatMap',
    geometry: { xAxis: { type: 'category', data: ['A', 'B'] }, yAxis: { type: 'value', defaultData: [0, 1, 2] } },
    data: [1, 2, 0, 1],
    next: [0, 1, 2, 1],
  },
  {
    type: 'pie',
    data: [{ name: 'A', value: 1 }, { name: 'B', value: 2 }],
    next: [{ name: 'A', value: 3 }, { name: 'B', value: 5 }],
  },
  {
    type: 'radar',
    geometry: { radar: { indicator: [{ name: 'A', max: 10 }, { name: 'B', max: 10 }, { name: 'C', max: 10 }] } },
    data: [{ name: 'Scores', value: [1, 2, 3] }],
    next: [{ name: 'Scores', value: [5, 4, 3] }],
  },
  { type: 'gauge', data: [{ name: 'A', value: 16 }], next: [{ name: 'A', value: 25 }] },
  {
    type: 'funnel',
    data: [{ name: 'A', value: 8 }, { name: 'B', value: 3 }],
    next: [{ name: 'A', value: 7 }, { name: 'B', value: 2 }],
  },
  {
    type: 'liquidFill',
    data: [{ value: 0.5 }],
    next: [{ value: 0.7 }],
  },
  {
    type: 'treemap',
    data: [{ name: 'A', value: 3 }, { name: 'B', value: 2 }],
    next: [{ name: 'A', value: 5 }, { name: 'B', value: 4 }],
  },
];

describe('图表渲染生命周期', () => {
  let harness: ReturnType<typeof createChartHarness> | undefined;

  afterEach(() => {
    harness?.dispose();
    harness = undefined;
  });

  test.each(chartCases)('$type 使用更新后的数据生成可绘制的图元', ({ type, geometry, data, next }) => {
    harness = createChartHarness(type);
    const { chart, context } = harness;
    const option = (values: typeof data) => ({
      ...geometry,
      animation: false,
      grid: { top: 0, right: 0, bottom: 0, left: 0 },
      series: [{ type, name: 'Sample', data: values }],
    }) as unknown as ChartOptions;

    chart.setOption(option(data), 'tvision');
    const initial = chart.dataContainer.getPipelines().slice();

    chart.setOption(option(next), 'tvision');
    const updated = chart.dataContainer.getPipelines();
    expect(initial.length).toBeGreaterThan(0);
    expect(updated.length).toBe(initial.length);
    expect(updated[0]).not.toBe(initial[0]);
    expect(chart.optionManager.getRawOption().series[0].data).toEqual(next);

    context.fill.mockClear();
    context.stroke.mockClear();
    context.fillRect.mockClear();
    // ChartCore drains coordinate-change events before drawing each frame.
    chart.eventHandler.batchRun();
    chart.draw();
    expect(context.fill.mock.calls.length + context.stroke.mock.calls.length + context.fillRect.mock.calls.length).toBeGreaterThan(0);
  });
});

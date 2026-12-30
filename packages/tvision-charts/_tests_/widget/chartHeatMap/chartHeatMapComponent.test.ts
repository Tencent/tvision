// @vitest-environment jsdom
import { afterEach, describe, expect, test, vi } from 'vitest';
import { createChartHarness, flushChartZoom } from '@tvision-charts/_tests_/support/chartHarness';
import ChartHeatMap from '@tvision-charts/src/widget/chartHeatMap/chartHeatMap';
import TooltipHandler from '@tvision-charts/src/widget/chartHeatMap/TooltipHandler';

describe('热力图分桶、绘制和提示', () => {
  let harness: ReturnType<typeof createChartHarness> | undefined;
  afterEach(() => {
    harness?.dispose();
    harness = undefined;
  });

  function renderHeatMap(data: number[], bucketsPaddings = {}) {
    harness = createChartHarness('heatMap');
    const { chart, context } = harness;
    const options = {
      animation: false, xBuckets: 2, yBuckets: 2, bucketsPaddings,
      xAxis: { type: 'category' as const, data: data.map((_, index) => `类目 ${index}`) },
      yAxis: { type: 'value' as const, min: 0, max: 100 },
      series: [{ type: 'heatMap' as const, name: '密度', data, label: { show: true } }],
    };
    chart.setOption(options, 'tvision');
    chart.eventHandler.batchRun();
    const heat = chart.dataContainer.getPipelines().find((item): item is ChartHeatMap => item instanceof ChartHeatMap);
    expect(heat).toBeDefined();
    return { chart, context, heat };
  }

  test('同一色块合并数据，提示展示区间和计数，移出后清除高亮', () => {
    const { chart, heat, context } = renderHeatMap([15, 20, 65, 70], { paddingLeft: 2, paddingTop: 3 });
    const bucket = heat.dataMap[0][0];
    expect(bucket.list.map(point => point.getYValue())).toEqual([15, 20]);
    const { x, y, width, height } = bucket.rect;
    const point = { x: x + width / 4, y: y + height / 2 };
    const coordinateRect = chart.coordinateControl.coordinate.getCoordinateRect();
    const callback = vi.fn();
    const handler = new TooltipHandler();
    expect(handler.concert([heat])).toBe(true);
    expect(handler.concert([])).toBe(false);
    handler.showTooltip([heat], { point, coordinateRect, handleTooltip: callback });
    expect(callback).toHaveBeenCalledWith(point, [{ items: [expect.objectContaining({
      name: '类目 0', value: 2, data: expect.objectContaining({ count: 2 }),
    })] }]);
    expect([heat.hoverXIndex, heat.hoverYIndex]).toEqual([0, 0]);

    heat.supportClip(true);
    expect(heat.getCoordinateRect()).toEqual(coordinateRect);
    context.fillText.mockClear();
    heat.draw(context);
    expect(context.fillText.mock.calls.map(([text]) => text)).toContain(2);

    handler.showTooltip([heat], { point: { x: -1, y: -1 }, coordinateRect, handleTooltip: callback });
    expect(callback).toHaveBeenLastCalledWith({ x: -1, y: -1 }, []);
    expect([heat.hoverXIndex, heat.hoverYIndex]).toEqual([undefined, undefined]);
  });

  test('缩放成一个类目时色块横跨绘图区，并保留原数据标签', () => {
    const { chart, heat } = renderHeatMap([30, 40, 70, 80]);
    chart.changeProgress(1 / 3, 1 / 3);
    flushChartZoom(chart);
    const bucket = heat.dataMap[0][0];
    const { x, y, width, height } = bucket.rect;
    expect(width).toBeCloseTo(chart.coordinateControl.coordinate.getCoordinateRect().width);
    expect(heat.getHover(x + width / 2, y + height / 2)).toMatchObject({
      axisValueLabel: '类目 1', items: [{ count: 1 }],
    });
  });

  test('默认提示格式化器只接收热力图并输出分桶范围和样本数', () => {
    const formatter = ChartHeatMap.customs.tooltip.formatter;
    expect(formatter([])).toBe('');
    expect(formatter([{ seriesType: 'bar' }])).toBe('');
    const result = formatter([{ seriesType: 'heatMap', data: { buckets: [0, 50] }, name: '甲', value: 2, marker: '标记' }]);
    expect(result).toContain('<span>甲</span>');
    expect(result).toContain('0~50');
    expect(result).toContain('标记');
    expect(result).toContain('>2<span>');
  });
});

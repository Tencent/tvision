// @vitest-environment jsdom
import { afterEach, describe, expect, test, vi } from 'vitest';
import { createChartHarness, mockChartTextHeight } from '@tvision-charts/_tests_/support/chartHarness';
import { ChartTreemap } from '@tvision-charts/src/widget/chartTreemap/chartTreemap';
import ChartTreemapGroup from '@tvision-charts/src/widget/chartTreemap/chartTreemapGroup';
import TooltipHandler from '@tvision-charts/src/widget/chartTreemap/TooltipHandler';

interface TreeDatum {
  name: string;
  value?: number;
  children?: TreeDatum[];
}

describe('矩形树图布局和交互', () => {
  let harness: ReturnType<typeof createChartHarness> | undefined;
  afterEach(() => {
    harness?.dispose();
    harness = undefined;
  });

  function setupTree(data: TreeDatum[]) {
    harness = createChartHarness('treemap');
    const { chart, context } = harness;
    const option = { animation: false, series: [{ type: 'treemap', data }] };
    // 已注册的系列尚未包含在公开系列联合类型中。
    const series = option.series as unknown as Parameters<typeof chart.setOption>[0]['series'];
    chart.setOption({ ...option, series }, 'tvision');
    chart.eventHandler.batchRun();
    const group = chart.dataContainer.getPipelines().find((item): item is ChartTreemapGroup => item instanceof ChartTreemapGroup);
    expect(group).toBeDefined();
    return { chart, context, group };
  }

  function renderTree(data: TreeDatum[] = [
    { name: '流量', value: 999, children: [
      { name: '入口', children: [{ name: '站点', value: 6 }, { name: '接口', value: 3 }] },
    ] },
    { name: '其他', value: 1 },
  ]) {
    const { chart, context, group } = setupTree(data);
    const [flow, other] = group.getChildren() as [ChartTreemapGroup, ChartTreemap];
    const [entry] = flow.getChildren() as ChartTreemapGroup[];
    const [site, api] = entry.getChildren() as ChartTreemap[];
    return { chart, context, data, group, flow, entry, site, api, other };
  }

  test('父节点按叶子聚合，面积与数值成比例，绘制时保留原始数据', () => {
    const metrics = mockChartTextHeight();
    try {
      const { chart, context, data, flow, entry, site, api, other } = renderTree();
      expect(flow.value).toBe(9);
      expect(entry.color).toBe(flow.color);
      expect([site, api, other].map(leaf => leaf.getPercent())).toEqual([60, 30, 10]);
      const area = (leaf: ChartTreemap) => {
        const { x0, x1, y0, y1 } = leaf.getData();
        return (x1 - x0) * (y1 - y0);
      };
      expect(area(site) / area(api)).toBeCloseTo(2);
      expect(area(site) + area(api) + area(other)).toBeCloseTo(chart.width * chart.height);
      expect(data[0].value).toBe(999);

      context.fillRect.mockClear();
      chart.draw();
      for (const leaf of [site, api, other]) {
        const { x0, x1, y0, y1 } = leaf.getData();
        expect(context.fillRect).toHaveBeenCalledWith(x0, y0, x1 - x0, y1 - y0);
      }
    } finally {
      metrics.mockRestore();
    }
  });

  test('提示递归命中叶节点，绘图区外不弹提示', () => {
    const { group, site } = renderTree();
    const handler = new TooltipHandler();
    const { x0, x1, y0, y1 } = site.getData();
    const point = { x: (x0 + x1) / 2, y: (y0 + y1) / 2 };
    const tooltip = vi.fn();
    expect(handler.concert([group])).toBe(true);
    expect(handler.concert([site])).toBe(true);
    expect(handler.concert([])).toBe(false);
    handler.showTooltip([group], { point, handleTooltip: tooltip });
    expect(tooltip).toHaveBeenCalledOnce();
    expect(tooltip).toHaveBeenCalledWith(point, [{ items: [expect.objectContaining({
      name: '站点', value: 6, percent: 60, seriesType: 'treemap',
    })] }]);
    handler.showTooltip([group], { point: { x: -1, y: -1 }, handleTooltip: tooltip });
    handler.showTooltip([], { point, handleTooltip: tooltip });
    expect(tooltip).toHaveBeenCalledOnce();
  });
});

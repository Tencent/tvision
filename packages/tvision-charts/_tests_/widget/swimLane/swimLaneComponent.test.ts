// @vitest-environment jsdom
import { afterEach, describe, expect, test, vi } from 'vitest';
import { createChartHarness, mockChartTextHeight } from '@tvision-charts/_tests_/support/chartHarness';
import SwimLane from '@tvision-charts/src/widget/swimLane/swimLane';
import TooltipHandler from '@tvision-charts/src/widget/swimLane/TooltipHandler';

describe('泳道图分组、布局和状态交互', () => {
  let harness: ReturnType<typeof createChartHarness> | undefined;
  let metrics: ReturnType<typeof mockChartTextHeight> | undefined;

  afterEach(() => {
    harness?.dispose();
    harness = undefined;
    metrics?.mockRestore();
    metrics = undefined;
  });

  function renderLanes() {
    harness = createChartHarness('swimLane');
    metrics = mockChartTextHeight();
    const { chart, context } = harness;
    const click = vi.fn();
    const formatter = vi.fn(value => `时刻 ${value}`);
    const data = [[30, '服务甲', '成功'], [10, '服务甲', '失败'], [20, '服务甲', '成功'], [20, '服务乙', '失败']];
    const option = {
      animation: false,
      legend: { show: true, data: ['成功', '失败'] },
      status: [{ name: '成功', color: '#00a870' }, { name: '失败', color: '#d54941' }],
      swimAxis: { type: 'value', axisLabel: { formatter } },
      series: [{ type: 'swimLane' as const, name: '应用日志', symbolSize: 6, click, data }],
    };
    // 已注册的系列尚未包含在公开系列联合类型中。
    const series = option.series as unknown as Parameters<typeof chart.setOption>[0]['series'];
    chart.setOption({ ...option, series }, 'tvision');
    chart.eventHandler.batchRun();
    chart.draw();
    const manager = chart.swimLaneManager;
    const lanes = chart.dataContainer.getPipelines().filter((item): item is SwimLane => item instanceof SwimLane);
    expect(lanes).toHaveLength(2);
    return { manager, lanes, context, click, formatter };
  }

  test('按标签分行并按值排序，同行的绘制点共享横轴比例', () => {
    const { lanes: [first, second], context, formatter } = renderLanes();
    const points = first.getSwimPoints();
    const [sameTime] = second.getSwimPoints();
    expect(first.getValueRange(first)).toEqual({ minValue: 10, maxValue: 30 });
    expect(points.map(point => point.getIndex())).toEqual([1, 2, 0]);
    expect(points[0].x).toBeLessThan(points[1].x);
    expect(points[1].x).toBeLessThan(points[2].x);
    expect(points[1].x).toBeCloseTo(sameTime.x);
    expect(points[1].y).not.toBe(sameTime.y);
    expect(context.arc).toHaveBeenCalledWith(points[1].x, points[1].y, 6, 0, Math.PI * 2);
    expect(formatter).toHaveBeenCalled();
  });

  test('单击和悬停返回原始数据索引，隐藏状态后取消绘制和命中', () => {
    const { manager, lanes, context, click } = renderLanes();
    const [lane] = lanes;
    const [failed, success] = lane.getSwimPoints();
    const point = { x: success.x, y: success.y };
    const callback = vi.fn();
    const tooltip = new TooltipHandler();
    const hover = () => tooltip.showTooltip(lanes, { point, handleTooltip: callback, swimLaneRect: manager.tableRender.getRect() });
    expect(tooltip.concert(lanes)).toBe(true);
    hover();
    expect(callback).toHaveBeenLastCalledWith(point, [{ items: [
      expect.objectContaining({ dataIndex: 2, name: 20, value: '成功', color: '#00a870' }),
    ] }]);
    manager.tableRender.onMouseDown(point.x, point.y);
    expect(click).toHaveBeenCalledWith(expect.objectContaining({ dataIndex: 2, label: '服务甲' }));
    const legend = manager.buildLegendItems();
    expect(legend.map(item => [item.getName(), item.getColor()])).toEqual([['成功', '#00a870'], ['失败', '#d54941']]);
    legend[0].setDisable(true);
    legend[0].onClick();
    expect(manager.statusIsVisible('成功')).toBe(false);
    hover();
    expect(callback).toHaveBeenLastCalledWith(point, []);
    context.arc.mockClear();
    lane.getParent().draw(context);
    expect(context.arc).toHaveBeenCalledWith(failed.x, failed.y, 6, 0, Math.PI * 2);
    expect(context.arc).not.toHaveBeenCalledWith(success.x, success.y, 6, 0, Math.PI * 2);
    manager.tableRender.onMouseDown(point.x, point.y);
    expect(click).toHaveBeenCalledTimes(1);
  });

  test('重建坐标轴分组时保留已有泳道，重复添加不会复制泳道', () => {
    const { manager, lanes } = renderLanes();
    const [oldGroup] = manager.getSwimGroups();
    manager.rebuildSwimLaneGroup(0);
    const [group] = manager.getSwimGroups();
    expect(group).not.toBe(oldGroup);
    expect(group.getChildren()).toEqual(lanes);
    expect(lanes[0].getParent()).toBe(group);
    manager.putSwimLane(lanes[0], 0);
    expect(group.getChildren()).toHaveLength(2);
  });
});

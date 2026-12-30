// @vitest-environment jsdom
import { afterEach, describe, expect, test, vi } from 'vitest';
import { createChartHarness, mockChartTextHeight } from '@tvision-charts/_tests_/support/chartHarness';
import { ChartRadar } from '@tvision-charts/src/widget/chartRadar/chartRadar';
import TooltipHandler from '@tvision-charts/src/widget/chartRadar/TooltipHandler';

describe('雷达图多边形、圆形坐标和提示', () => {
  let harness: ReturnType<typeof createChartHarness> | undefined;
  afterEach(() => {
    harness?.dispose();
    harness = undefined;
  });

  function renderRadar(singleDimension = false) {
    harness = createChartHarness('radar');
    const { chart, context } = harness;
    const options = {
      animation: false,
      radar: {
        indicator: ['容量', '延迟', '可用性'].map(name => ({ name, max: 20 })),
        singleDimension, shape: 'circle' as const,
        splitArea: { show: true }, splitLine: { show: true },
      },
      series: [{
        type: 'radar' as const,
        data: [{ name: '甲', value: [8, 10, 12], areaStyle: { color: '#0052d9', opacity: 0.4 } },
          { name: '乙', value: [5, 9, 11] }],
      }],
    };
    chart.setOption(options, 'tvision');
    chart.eventHandler.batchRun();
    chart.draw();
    const lines = chart.dataContainer.getPipelines().filter((item): item is ChartRadar => item instanceof ChartRadar);
    expect(lines).toHaveLength(2);
    return { chart, context, lines, radarManager: lines[0].radarManager };
  }

  test.each([false, true])('提示按所选维度返回对应系列和数值（单维度 %s）', (singleDimension) => {
    const { chart, lines, radarManager } = renderRadar(singleDimension);
    const handler = new TooltipHandler();
    expect(handler.concert(lines)).toBe(true);
    const handleTooltip = vi.fn();
    const drawSymbols = vi.fn();
    const { x, y } = lines[0].closeLine[0];
    const point = { x, y };
    try {
      handler.showTooltip(lines, { point, handleTooltip, drawSymbols, radarManager, optionManager: chart.optionManager });
      const [, groups] = handleTooltip.mock.lastCall;
      expect(groups.length).toBeGreaterThan(0);
      const items = groups[0].items;
      if (singleDimension) {
        expect(items.map(item => [item.label, item.value])).toEqual([['甲', 8], ['乙', 5]]);
      } else {
        expect(items.map(item => [item.label, item.value])).toEqual([['容量', 8], ['延迟', 10], ['可用性', 12]]);
      }
      expect(drawSymbols.mock.lastCall[0]).toEqual(expect.arrayContaining([expect.objectContaining({ type: 'arc' })]));
      handler.showTooltip(lines, { point: { x: -1, y: -1 }, handleTooltip, drawSymbols, radarManager, optionManager: chart.optionManager });
      expect(handleTooltip).toHaveBeenLastCalledWith({ x: -1, y: -1 }, []);
    } finally {
      handler.markPointAnimation?.cancel();
    }
  });

  test('默认提示过滤其他图表，保留雷达指标名称和读数', () => {
    const formatter = ChartRadar.customs.tooltip.formatter;
    expect(formatter([{ seriesType: 'bar' }])).toBe('');
    const text = formatter([
      { seriesType: 'bar', label: '柱图', value: 100 },
      { seriesType: 'radar', seriesName: '服务', label: '延迟', value: 8, marker: '' },
    ]);
    expect(text).toContain('服务');
    expect(text).toContain('延迟');
    expect(text).toContain('8');
    expect(text).not.toContain('柱图');
  });

  test('隐藏坐标网格后停止绘制，更新数值后重算多边形', () => {
    const { context, lines: [line], radarManager } = renderRadar();
    const radar = radarManager.getRadar(0);
    radar.setVisible(false);
    context.arc.mockClear();
    radar.draw(context);
    expect(context.arc).not.toHaveBeenCalled();
    radar.setVisible(true);
    radar.draw(context);
    expect(context.arc).toHaveBeenCalled();

    const before = line.closeLine[0];
    line.setValues([16, 10, 12]);
    line.setLineWidth(4);
    line.draw(context);
    expect(line.closeLine[0]).not.toEqual(before);
    expect(line.getLineWidth()).toBe(4);
  });

  test('圆形坐标绘制分隔弧，系列多边形保留填充透明度和描边颜色', () => {
    const metrics = mockChartTextHeight();
    try {
      const { context, lines: [line], radarManager } = renderRadar();
      const radar = radarManager.getRadar(0);
      context.arc.mockClear();
      radar.draw(context);
      expect(context.arc.mock.calls.length).toBeGreaterThanOrEqual(radar.splitCount);
      line.setAreaStyle({ color: '#abc123', opacity: 0.4, borderColor: '#123abc' });
      const canvas = Object.assign(context, { fillStyle: '', globalAlpha: 1, strokeStyle: '' });
      const fills: Array<[string, number]> = [];
      context.fill.mockImplementation(() => { fills.push([canvas.fillStyle, canvas.globalAlpha]); });
      line.draw(context);
      expect(fills).toContainEqual(['#abc123', 0.4]);
      expect(canvas.strokeStyle).toBe('#123abc');
    } finally {
      metrics.mockRestore();
    }
  });
});

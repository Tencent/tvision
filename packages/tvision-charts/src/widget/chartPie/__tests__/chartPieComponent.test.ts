// @vitest-environment jsdom
import { afterEach, describe, expect, test, vi, beforeEach } from 'vitest';
import type { PieSeriesOption } from '../../../export/series/pie';
import { createChartHarness, mockChartTextHeight } from '../../../../tests/support/chartHarness';
import Animation from '../../../animation/animation';
import { ChartPie } from '../chartPie';
import ChartPieGroup from '../chartPieGroup';
import TooltipHandler from '../TooltipHandler';

describe('饼图扇区、标签和数据提示', () => {
  let harness: ReturnType<typeof createChartHarness> | undefined;
  let metrics: ReturnType<typeof mockChartTextHeight> | undefined;

  afterEach(() => {
    harness?.dispose();
    harness = undefined;
    metrics?.mockRestore();
    metrics = undefined;
  });

  function renderPie(overrides: Partial<PieSeriesOption> = {}) {
    harness = createChartHarness('pie');
    metrics = mockChartTextHeight();
    const { chart, context } = harness;
    chart.setOption({
      animation: false,
      series: [{ type: 'pie', name: '耗时', radius: [25, 100],
        data: [{ name: '读取', value: 3 }, { name: '写入', value: 1 }], ...overrides }],
    }, 'tvision');
    chart.eventHandler.batchRun();
    chart.draw();
    const group = chart.dataContainer.getPipelines().find((item): item is ChartPieGroup => item instanceof ChartPieGroup);
    expect(group).toBeDefined();
    return { chart, group, context, pies: group.getChildren() as ChartPie[] };
  }

  test('自动合并小项，保持输入顺序并在提示中保留来源和占比', () => {
    const data = [{ name: '极小', value: 1 }, { name: '主要', value: 96 }, { name: '较小', value: 3 }];
    const { pies: [major, rest] } = renderPie({ data, autoMerge: true, autoMergePercent: 5, mergeItemName: '尾部' });
    expect(data.map(item => item.name)).toEqual(['极小', '主要', '较小']);
    expect(major.getAngle()).toBeCloseTo(2 * Math.PI * 0.96);
    expect(rest.buildTooltipInfo()).toMatchObject({ name: '尾部', value: 4, percent: 4,
      merged: [{ name: '较小', percent: 3 }, { name: '极小', percent: 1 }] });
    const markup = ChartPie.customs.tooltip.formatter([rest.buildTooltipInfo()]);
    expect(markup).toContain('较小');
    expect(markup).toContain('极小');
  });

  test.each(['area', 'radius'] as const)('玫瑰图以 %s 布局并用半径呈现数值', (roseType) => {
    const { pies: [larger, smaller], context } = renderPie({ roseType, itemStyle: {
      borderWidth: 2, borderColor: '#0052d9', borderRadius: [2, 3],
    } });
    expect(larger.getNowRadiusOuter()).toBe(100);
    expect(smaller.getNowRadiusOuter()).toBe(50);
    expect(larger.getAngle()).toBeCloseTo(roseType === 'area' ? Math.PI : Math.PI * 1.5);
    expect(context.arc).toHaveBeenCalled();
    expect(context.stroke).toHaveBeenCalled();
  });

  test('环内空心区域忽略悬停，命中扇区时格式化标签并发送对应数据', () => {
    const normal = vi.fn(param => [{ text: `常态 ${param.percent ?? param.total}` }]);
    const hover = vi.fn(param => [{ text: `悬停 ${param.value}` }]);
    const { group, context } = renderPie({ label: { show: true, layout: 'inner', formatters: { normal, hover } } });
    const x = group.rect.x + group.rect.width / 2;
    const y = group.rect.y + group.rect.height / 2;
    const tooltip = new TooltipHandler();
    const notify = vi.fn();
    const show = (point: { x: number; y: number }) => tooltip.showTooltip([group], { point, handleTooltip: notify });
    expect(tooltip.concert([group])).toBe(true);
    expect(normal).toHaveBeenCalledWith(expect.objectContaining({ total: 4 }));
    show({ x, y });
    expect(notify).not.toHaveBeenCalled();
    show({ x: x + 60, y });
    expect(notify).toHaveBeenCalledWith({ x: x + 60, y }, [{ items: [
      expect.objectContaining({ name: '读取', value: 3, percent: 75 }),
    ] }]);
    group.draw(context);
    expect(hover).toHaveBeenCalledWith(expect.objectContaining({ value: 3 }));
    expect(context.fillText.mock.calls.map(([text]) => text)).toContain('悬停 3');
    show({ x, y });
    expect(group.hoverList).toHaveLength(0);
    expect(notify).toHaveBeenCalledOnce();
  });

  test('外部标签包含占比并提供可见的引导线', () => {
    const { group, context } = renderPie({ label: { show: true, layout: 'outer' } });
    expect(group.labelLines).toHaveLength(2);
    expect(context.fillText.mock.calls.map(([text]) => text)).toEqual(expect.arrayContaining(['75%', '25%']));
  });

  test('空数据启用自动合并时保留占位饼，且不产生提示', () => {
    const { group, pies, context } = renderPie({ data: [], autoMerge: true });
    expect(pies).toHaveLength(1);
    expect(group.enabled).toBe(false);
    expect(context.fill).toHaveBeenCalled();
    expect(group.getHover(320, 150, [])).toBeNull();
  });

  describe('[pie-zero-total-percentage] 总值为零时扇区百分比为零', () => {
    let verifyDefect: () => void;

    beforeEach(() => {
      const { pies } = renderPie({
        data: [
          { name: '读取', value: 0 },
          { name: '写入', value: 0 },
        ],
      });
      const observed = pies.map((pie) => pie.buildTooltipInfo().percent);
      verifyDefect = () => {
        expect(observed).toEqual([0, 0]);
      };
    });

    test('场景准备与正常行为', () => {
      expect(verifyDefect).toThrowError(expect.objectContaining({ name: 'AssertionError' }));
    });

    test.fails('目标缺陷断言', () => {
      verifyDefect();
    });
  });

  test('点击命中扇区时发送系列数据，点击环心不发送', () => {
    const { chart, group } = renderPie();
    const onClick = vi.fn();
    chart.on('click', 'pie', onClick);
    const x = group.rect.x + group.rect.width / 2;
    const y = group.rect.y + group.rect.height / 2;
    try {
      chart.handleMouseClickListener({ offsetX: x, offsetY: y, stopPropagation: vi.fn() });
      expect(onClick).not.toHaveBeenCalled();
      chart.handleMouseClickListener({ offsetX: x + 60, offsetY: y, stopPropagation: vi.fn() });
      expect(onClick).toHaveBeenCalledOnce();
      expect(onClick).toHaveBeenCalledWith(expect.objectContaining({ data: [{ items: [
        expect.objectContaining({ name: '读取', value: 3 }),
      ] }] }));
    } finally {
      chart.off('click', onClick);
    }
  });

  test('选中扇区扩展外缘，隐藏和移除扇区后重新分配角度', () => {
    const { group, pies: [first, second], context } = renderPie();
    const { x, y, width, height } = group.getRect();
    const select = vi.fn();
    group.handSelected(x + width / 2 + 60, y + height / 2, select);
    expect(select).toHaveBeenCalledWith([first]);
    first.setSelected(true);
    first.setScaleSize(0);
    context.arc.mockClear();
    group.draw(context);
    expect(context.arc.mock.calls.some(([, , radius]) => radius === 101.5)).toBe(true);
    first.highlight(true);
    group.pipeEventHandler.batchRun();
    expect(first.isVisible()).toBe(false);
    expect(second.getAngle()).toBeCloseTo(2 * Math.PI);
    first.highlight(false);
    group.pipeEventHandler.batchRun();
    expect(first.getAngle()).toBeCloseTo(1.5 * Math.PI);
    group.removeByName('写入');
    expect(group.getChildren()).toEqual([first]);
    expect(first.getAngle()).toBeCloseTo(2 * Math.PI);
  });

  test('手动推进角度及悬停动画，并在退出和销毁时清理任务', () => {
    const { group, pies: [pie], context } = renderPie();
    const angle = pie.getAngle();
    const run = vi.spyOn(Animation.prototype, 'run').mockImplementation(() => {});
    try {
      pie.setScaleSize(0);
      pie.setAnimation(true);
      pie.beginAngleAnimation();
      const previous = pie.angleAnimation;
      pie.beginAngleAnimation();
      expect(previous.hasDone()).toBe(true);
      const phase = pie.angleAnimation.core;
      phase.callback(phase.millisecond / 2);
      expect(pie.getNowAngle()).toBeCloseTo(angle / 2);
      group.draw(context);
      phase.callback(phase.millisecond);
      expect(pie.getNowAngle()).toBeCloseTo(angle);

      pie.onEnter();
      const enter = pie.radiusAnimation;
      enter.core.callback(enter.core.millisecond);
      expect(pie.hover).toBe(true);
      expect(pie.extendsLength).toBeCloseTo(100 * 0.015);
      pie.onLeave();
      expect(enter.hasDone()).toBe(true);
      const leave = pie.radiusAnimation;
      leave.core.callback(leave.core.millisecond);
      expect(pie.hover).toBe(false);
      expect(pie.extendsLength).toBe(0);
      pie.destroy();
      expect(leave.hasDone()).toBe(true);
      expect(pie.angleAnimation).toBeNull();
    } finally {
      run.mockRestore();
    }
  });

  test('图例画出色条和名称，禁用后切换到灰色', () => {
    const { pies: [pie], context } = renderPie();
    const legend = {
      getName: () => '读取',
      getColor: () => '#0052d9',
      getFont: () => '12px sans-serif',
      getRect: () => ({ x: 0, y: 0, width: 90, height: 20 }),
      isDisable: vi.fn().mockReturnValue(false),
    };
    const canvas = Object.assign(context, { fillStyle: '' });
    const fills: string[] = [];
    context.fill.mockImplementation(() => { fills.push(canvas.fillStyle); });
    pie.drawLegend(context, legend);
    legend.isDisable.mockReturnValue(true);
    pie.drawLegend(context, legend);
    expect(fills).toEqual(['#0052d9', '#ccc']);
    expect(context.fillText.mock.calls.map(([text]) => text)).toContain('读取');
  });

  test('外部悬停标签在对应扇区两侧使用格式化文本，离开后恢复常态', () => {
    const normal = vi.fn(param => [{ text: `占比 ${param.percent}` }]);
    const hover = vi.fn(param => [{ text: `当前 ${param.value}` }]);
    const { group, context, pies } = renderPie({ label: { show: true, layout: 'outer', formatters: { normal, hover } } });
    const { rect } = group;
    const x = rect.x + rect.width / 2;
    const y = rect.y + rect.height / 2;
    pies.forEach((pie) => {
      const angle = pie.getStartAngle() + pie.getAngle() / 2;
      expect(group.getHover(x + 60 * Math.cos(angle), y + 60 * Math.sin(angle), [])).toBe(true);
      context.fillText.mockClear();
      group.draw(context);
      expect(context.fillText.mock.calls.map(([text]) => text)).toContain(`当前 ${pie.getValue()}`);
    });
    expect(group.getHover(x, y, [])).toBe(false);
    context.fillText.mockClear();
    group.draw(context);
    expect(context.fillText.mock.calls.map(([text]) => text)).toEqual(expect.arrayContaining(['占比 75', '占比 25']));
  });
});

// @vitest-environment jsdom
import { afterEach, describe, expect, test, vi } from 'vitest';
import type { Description, FlameSeriesOption } from '@tvision-charts/src/export/series/flame';
import { createChartHarness, mockChartTextHeight } from '@tvision-charts/_tests_/support/chartHarness';
import Animation from '@tvision-charts/src/animation/animation';
import ChartFlame from '@tvision-charts/src/widget/chartFlame/chartFlame';
import TooltipHandler from '@tvision-charts/src/widget/chartFlame/TooltipHandler';
import ClickHandler from '@tvision-charts/src/widget/chartFlame/ClickHandler';

describe('火焰图布局和交互', () => {
  let harness: ReturnType<typeof createChartHarness> | undefined;
  let metrics: ReturnType<typeof mockChartTextHeight> | undefined;
  afterEach(() => {
    harness?.dispose();
    harness = undefined;
    metrics?.mockRestore();
    metrics = undefined;
  });

  function renderFlame(overrides: Partial<FlameSeriesOption> & { reset?: Description } = {}) {
    harness = createChartHarness('flame');
    metrics = mockChartTextHeight();
    const { chart, context } = harness;
    chart.setOption({
      animation: false,
      series: [{
        type: 'flame',
        data: { name: '入口', value: 100, children: [
          { name: 'loader`readFile(buffer)', value: 75, fillColor: '#0052d9', children: [
            { name: 'decodeUtf8', value: 30, children: [{ name: 'parseBody', value: 15 }] },
          ] },
          { name: 'writeCache', value: 25, fillColor: '#d54941' },
        ] },
        ...overrides,
      }],
    }, 'tvision');
    chart.eventHandler.batchRun();
    const flame = chart.dataContainer.getPipelines().find((item): item is ChartFlame => item instanceof ChartFlame);
    expect(flame).toBeDefined();
    flame.draw(context);
    return { chart, context, flame };
  }

  test('层级布局保留父子耗时比例，提示返回命中块的名称和局部占比', () => {
    const { flame } = renderFlame({ hue: 'cold' });
    const root = flame.findOneRectByName('入口');
    const read = flame.findOneRectByName('readFile');
    const write = flame.findOneRectByName('writeCache');
    const decode = flame.findOneRectByName('decodeUtf8');
    expect(read.width + write.width + flame.rectPadding).toBeCloseTo(root.width);
    expect(read.width / write.width).toBeCloseTo(3);
    expect(decode.width / read.width).toBeCloseTo(0.4);
    expect(decode.startY).toBeLessThan(read.startY);

    const tooltip = new TooltipHandler();
    const notify = vi.fn();
    const point = { x: decode.startX + 1, y: decode.startY + 1 };
    expect(tooltip.concert([flame])).toBe(true);
    tooltip.showTooltip([flame], { point, handleTooltip: notify });
    expect(notify).toHaveBeenCalledWith(point, [{
      items: [expect.objectContaining({ name: 'decodeUtf8', value: 30, percent: 40, seriesType: 'flame' })],
    }]);
    tooltip.showTooltip([flame], { point, handleTooltip: notify, isCancel: true });
    tooltip.showTooltip([flame], { point: { x: -1, y: -1 }, handleTooltip: notify });
    expect(notify).toHaveBeenCalledTimes(1);
  });

  test('点选调用后聚焦子树，点击重置文本恢复原始比例', () => {
    const { chart, context, flame } = renderFlame({
      reset: { show: true, transformX: () => 300, transformY: () => 2 },
      descriptions: [{ text: '采样窗口', show: true }, { text: '隐藏说明', show: false }],
    });
    const read = flame.findOneRectByName('readFile');
    const write = flame.findOneRectByName('writeCache');
    const root = flame.findOneRectByName('入口');
    const readWidth = read.width;
    const action = new ClickHandler();
    const click = (x: number, y: number) => action.click([flame], { point: { x, y }, optionManager: chart.optionManager });
    expect(action.concert([flame])).toBe(true);
    click(-1, -1);
    expect(flame.currentFlame).toBeFalsy();
    click(read.startX + 1, read.startY + 1);
    context.strokeRect.mockClear();
    flame.draw(context);
    expect(read.width).toBe(root.width);
    expect(write.width).toBe(0);
    expect(context.strokeRect).toHaveBeenCalledTimes(1);
    expect(context.fillText.mock.calls.map(([text]) => text)).toEqual(expect.arrayContaining(['采样窗口', 'Reset']));
    expect(context.fillText.mock.calls.map(([text]) => text)).not.toContain('隐藏说明');

    click(301, 3);
    expect(flame.currentFlame).toBe(root);
    context.strokeRect.mockClear();
    flame.reset();
    flame.draw(context);
    expect(read.width).toBeCloseTo(readWidth);
    expect(context.strokeRect).not.toHaveBeenCalled();
  });

  test('关键字高亮保持命中颜色并淡化其他块，取消后恢复颜色', () => {
    const { context, flame } = renderFlame({ itemStyle: { calcFillColor: () => '#00a870' } });
    const canvas = Object.assign(context, { fillStyle: '' });
    const colors: string[] = [];
    context.fillRect.mockImplementation(() => { colors.push(canvas.fillStyle); });
    flame.highlight(['readFile']);
    flame.draw(context);
    expect(colors).toContain('#0052d9');
    expect(colors).toContain('rgba(213,73,65, 0.3)');
    flame.downplay();
    colors.length = 0;
    flame.draw(context);
    expect(colors).toEqual(expect.arrayContaining(['#0052d9', '#d54941', '#00a870']));
  });

  test('选中后重启动画，绘制宽度按进度增长到完整宽度', () => {
    const { context, flame } = renderFlame();
    const root = flame.findOneRectByName('入口');
    const phases: Animation[] = [];
    const run = vi.spyOn(Animation.prototype, 'run').mockImplementation(function (this: Animation) {
      phases.push(this);
    });
    try {
      flame.setAnimation(true);
      flame.beginAnimation(true);
      flame.beginAnimation(true);
      expect(phases).toHaveLength(2);
      expect(phases[0].hasDone()).toBe(true);
      const { core } = phases[1];
      core.callback(core.millisecond / 2);
      context.fillRect.mockClear();
      flame.draw(context);
      expect(context.fillRect.mock.calls[0][2]).toBeCloseTo(root.width / 2);
      core.callback(core.millisecond);
      context.fillRect.mockClear();
      flame.draw(context);
      expect(context.fillRect.mock.calls[0][2]).toBeCloseTo(root.width);
    } finally {
      run.mockRestore();
    }
  });
});

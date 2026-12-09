// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, onTestFinished, test, vi } from 'vitest';
import { GlobalMarkLine } from '../../../remark/markLine';
import { LineShape } from '../../../remark/symbolShape';
import { hex2Rgba } from '../../../utils/commonUtil';
import { getScaleMatrix, Matrix, pointMultiplyMatrix } from '../../../utils/matrixUtil';
import { TopFixedAxis } from '../TopFixedAxis';
import ChartBar from '../chartBar';
import { ChartBarComponent } from '../chartBarComponent';
import type { BarSeriesOption } from '../../../export/series/bar';
import { createCartesianDrawingHarness } from '../../../../tests/support/cartesianDrawingHarness';
import DashBarPlugin from '../plugins/dashBarPlugin';
import MinMaxBarPlugin from '../plugins/minMaxBarPlugin';
import RetroLCDBarPlugin from '../plugins/retroLCDBarPlugin';
import {
  createChartHarness, flushChartZoom, mockChartTextHeight, stubUnmeasuredFontHeight,
} from '../../../../tests/support/chartHarness';

interface GroupOptions {
  horizontal?: boolean;
  categoryInverse?: boolean;
  valueInverse?: boolean;
  stacked?: boolean;
  planData?: Array<number | null>;
  barGap?: string | number;
}

interface BarRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

beforeEach(stubUnmeasuredFontHeight);

describe('柱状图分组布局', () => {
  let harness: ReturnType<typeof createChartHarness> | undefined;
  afterEach(() => {
    harness?.dispose();
    harness = undefined;
  });

  function renderBars({
    horizontal = false,
    categoryInverse = false,
    valueInverse = false,
    stacked = false,
    planData = [3, -4],
    barGap = '50%',
  }: GroupOptions = {}) {
    harness = createChartHarness('bar');
    const { chart, context } = harness;
    const category = { type: 'category' as const, data: ['一月', '二月'], inverse: categoryInverse };
    const value = { type: 'value' as const, min: -10, max: 10, inverse: valueInverse };
    chart.setOption({
      animation: false,
      xAxis: horizontal ? value : category,
      yAxis: horizontal ? category : value,
      series: [
        { type: 'bar', name: '计划', data: planData, barWidth: '70%', barMaxWidth: 20, barGap,
          stack: stacked ? 'total' : undefined },
        { type: 'bar', name: '实际', data: [5, -2], barWidth: '70%', barMaxWidth: 20, barGap },
        ...(stacked ? [{
          type: 'bar' as const, name: '追加', data: [2, -3], barWidth: '70%', barMaxWidth: 20, barGap,
          stack: 'total',
        }] : []),
      ],
    }, 'tvision');
    chart.eventHandler.batchRun();

    const bars = chart.dataContainer.getPipelines().filter((item): item is ChartBar => item instanceof ChartBar);
    expect(bars).toHaveLength(stacked ? 3 : 2);
    const points = bars.map(bar => bar.pickOutPointInfo()[0]);
    const rects = points.map(series => series.map(point => point.getAdditionalDataByKey('barRect') as BarRect));
    return { bars, context, points, rects };
  }

  test.each([
    ['纵向常规类目轴', false, false],
    ['横向常规类目轴', true, false],
    ['横向反转类目轴', true, true],
  ] as const)('%s 保持分组间距、系列顺序和数据标签', (_, horizontal, categoryInverse) => {
    const { bars, context, points, rects } = renderBars({ horizontal, categoryInverse });
    const categoryStart = horizontal ? 'y' : 'x';
    const thickness = horizontal ? 'height' : 'width';

    expect(bars.map(bar => bar.getGroupCount())).toEqual([2, 2]);
    expect(points.map(series => series.map(point => point.getXValue()))).toEqual([
      ['一月', '二月'], ['一月', '二月'],
    ]);
    expect(points.map(series => series.map(point => point.getYValue()))).toEqual([[3, -4], [5, -2]]);

    for (let category = 0; category < 2; category++) {
      const first = rects[0][category];
      const second = rects[1][category];
      expect(first[thickness]).toBeCloseTo(20);
      expect(second[thickness]).toBeCloseTo(20);
      expect(first[categoryStart] + first[thickness]).toBeLessThan(second[categoryStart]);
    }

    for (const [first, second] of rects) {
      expect(first[categoryStart] < second[categoryStart]).toBe(horizontal === categoryInverse);
    }

    expectValueDirection(rects, horizontal, horizontal);
    context.fill.mockClear();
    bars.forEach((bar, index) => {
      bar.drawBars(context, points[index]);
      expect(bar.getRectList()).toEqual(rects[index]);
      rects[index].forEach((rect, category) => {
        const picked = bar.getPointInfo(rect.x + rect.width / 2, rect.y + rect.height / 2);
        expect(picked.getXValue()).toBe(points[index][category].getXValue());
        expect(picked.getYValue()).toBe(points[index][category].getYValue());
      });
    });
    expect(context.fill).toHaveBeenCalledTimes(4);
  });

  describe('[bar-horizontal-category-axis-inverse] 纵向分组柱按反转后的横向类目排序', () => {
    let verifyDefect: () => void;

    beforeEach(() => {
      const { rects } = renderBars({ categoryInverse: true });

      verifyDefect = () => {
        for (const [january, february] of rects) {
          expect(january.x).toBeGreaterThan(february.x);
        }
      };
    });

    test('场景准备与正常行为', () => {
      expect(verifyDefect).toThrowError(expect.objectContaining({ name: 'AssertionError' }));
    });

    test.fails('目标缺陷断言', () => {
      verifyDefect();
    });
  });

  function expectValueDirection(rects: BarRect[][], horizontal: boolean, positiveAfterBaseline: boolean) {
    const start = horizontal ? 'x' : 'y';
    const length = horizontal ? 'width' : 'height';
    for (const [positive, negative] of rects) {
      const positiveEnd = positive[start] + positive[length];
      const negativeEnd = negative[start] + negative[length];
      if (positiveAfterBaseline) {
        expect(positive[start]).toBeCloseTo(negativeEnd);
        expect(positiveEnd).toBeGreaterThan(negativeEnd);
      } else {
        expect(negative[start]).toBeCloseTo(positiveEnd);
        expect(negativeEnd).toBeGreaterThan(positiveEnd);
      }
    }
  }

  describe.each([
    ['纵向', false],
    ['横向', true],
  ] as const)('[bar-value-axis-inverse] %s分组柱沿反转数值轴伸展', (_, horizontal) => {
    let verifyDefect: () => void;

    beforeEach(() => {
      const { rects } = renderBars({ horizontal, valueInverse: true });
      verifyDefect = () => {
        expectValueDirection(rects, horizontal, !horizontal);
      };
    });

    test('场景准备与正常行为', () => {
      expect(verifyDefect).toThrowError(expect.objectContaining({ name: 'AssertionError' }));
    });

    test.fails('目标缺陷断言', () => {
      verifyDefect();
    });
  });

  test('空值与零值不绘制柱子，旁边系列在组内保留原来的位置', () => {
    const { bars, context, points, rects } = renderBars({ planData: [null, 0], barGap: 8 });
    expect(points[0][0].getPoint()).toBeNull();
    expect(rects[0][0]).toBeUndefined();
    expect(rects[0][1].height).toBe(0);
    expect(bars.map(bar => bar.getGroupCount())).toEqual([2, 2]);
    expect(rects[0][1].x + rects[0][1].width).toBeLessThan(rects[1][1].x);

    context.fill.mockClear();
    bars.forEach((bar, index) => bar.drawBars(context, points[index]));
    expect(bars[0].getRectList()).toEqual([]);
    expect(bars[1].getRectList()).toEqual(rects[1]);
    expect(context.fill).toHaveBeenCalledTimes(2);
  });

  test('同组堆叠柱共享类目偏移，正负值分别从上一段端点延伸', () => {
    const { bars, rects } = renderBars({ stacked: true });
    const [[positiveBase, negativeBase], [independent], [positiveTop, negativeTop]] = rects;

    expect(bars.map(bar => bar.getGroupCount())).toEqual([2, 2, 2]);
    expect(positiveTop.x).toBeCloseTo(positiveBase.x);
    expect(negativeTop.x).toBeCloseTo(negativeBase.x);
    expect(positiveTop.y + positiveTop.height).toBeCloseTo(positiveBase.y);
    expect(negativeTop.y).toBeCloseTo(negativeBase.y + negativeBase.height);
    expect(Math.abs(independent.x - positiveBase.x)).toBeGreaterThanOrEqual(positiveBase.width);
  });
});

describe('柱状图标线、缩放与悬停', () => {
  let harness: ReturnType<typeof createChartHarness> | undefined;
  afterEach(() => {
    harness?.dispose();
    harness = undefined;
    vi.useRealTimers();
  });

  type ChartOptions = Parameters<ReturnType<typeof createChartHarness>['chart']['setOption']>[0];
  const categories = ['一月', '二月', '三月', '四月', '五月'];
  const markStyle = { normal: { color: '#0052d9', width: 2, opacity: 1, type: 'dashed' as const } };
  const focus = { focus: 'series', itemStyle: {} };
  const colors = ['#0052d9', '#d54941'];

  function renderBars(options: Partial<ChartOptions> = {}, horizontal = false, seriesCount = 2) {
    harness = createChartHarness('bar');
    const { chart, context } = harness;
    const category = { type: 'category' as const, data: categories };
    const value = { type: 'value' as const, min: -20, max: 20 };
    chart.setOption({
      animation: false,
      xAxis: horizontal ? value : category,
      yAxis: horizontal ? category : value,
      series: [
        { type: 'bar', name: '计划', data: [3, -9, 0, 4, 2], itemStyle: { color: colors[0] }, emphasis: focus },
        { type: 'bar', name: '实际', data: [5, 7, 13, 6, 10], itemStyle: { color: colors[1] }, emphasis: focus },
      ],
      ...options,
    }, 'tvision');
    chart.eventHandler.batchRun();
    const bars = chart.dataContainer.getPipelines().filter((item): item is ChartBar => item instanceof ChartBar);
    expect(bars).toHaveLength(seriesCount);
    return { chart, context, bars };
  }

  function renderSingleBar(serie: BarSeriesOption & { data: number[] }, horizontal = false) {
    const rect = { x: 0, y: -40, width: 100, height: 80 };
    const { chart, context, eventHandler, optionManager } = createCartesianDrawingHarness([serie], categories, rect, horizontal);
    const getContext = vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(kind => (
      kind === '2d' ? context as unknown as CanvasRenderingContext2D : null
    ));
    onTestFinished(() => { getContext.mockRestore(); });
    const series = optionManager.getOption().series;
    const bar = new ChartBarComponent().createChart(optionManager, series[0], eventHandler, {
      chart, series, seriesIndex: 0, color: optionManager.getColorByIndex(0),
    });
    expect(bar).toBeInstanceOf(ChartBar);
    bar.areas = { values: serie.data };
    bar.setGroupCount(1);
    bar.setIndex(0);
    bar.setIndexRange(0, serie.data.length - 1, true);
    bar.setMatrix(horizontal ? new Matrix([[0, 10, 0], [2, 0, 0], [0, 0, 1]]) : getScaleMatrix(10, -2), true);
    bar.calculatePointInfo();
    return { bar, context };
  }

  function getMarkLine(chart: ReturnType<typeof createChartHarness>['chart']): GlobalMarkLine {
    const mark = chart.operatorLayer.list.data.find((item): item is GlobalMarkLine => item instanceof GlobalMarkLine);
    expect(mark).toBeDefined();
    return mark;
  }

  test('全局零值标线与柱子共用零基线，虚线裁剪在绘图区', () => {
    const formatter = vi.fn(() => '预算基线');
    const { chart, context, bars } = renderBars({
      markLine: { data: [{ yAxis: 0 }], lineStyle: markStyle, symbol: 'circle', label: { formatter } },
    });
    const positiveBar = bars[0].pickOutPointInfo()[0][0].getAdditionalDataByKey('barRect');
    const zero = positiveBar.y + positiveBar.height;
    const mark = getMarkLine(chart);
    expect(mark.configs).toHaveLength(1);
    expect(formatter).toHaveBeenCalledWith({
      startPoint: { x: expect.any(Number), y: zero },
      footPoint: { x: expect.any(Number), y: zero },
    });

    context.clip.mockClear();
    context.arc.mockClear();
    context.setLineDash.mockClear();
    context.fillText.mockClear();
    mark.draw(context);

    expect(context.arc.mock.calls.map(([, y]) => y)).toEqual([zero, zero]);
    expect(context.setLineDash).toHaveBeenCalledWith([4, 4]);
    expect(context.clip).toHaveBeenCalledTimes(1);
    expect(context.fillText.mock.calls.map(([text]) => text)).toContain('预算基线');
  });

  test('类目缩放重算分组矩形，悬停仍返回原始索引和系列', () => {
    const { chart, bars } = renderBars();
    const oldRect = bars[0].pickOutPointInfo()[0][3].getAdditionalDataByKey('barRect');
    chart.changeProgress(0.25, 0.75);
    flushChartZoom(chart);

    expect(bars.map(bar => bar.pickOutPointInfo()[0].map(point => point.getIndex()))).toEqual([[1, 2, 3], [1, 2, 3]]);
    const lastRect = bars[0].pickOutPointInfo()[0][2].getAdditionalDataByKey('barRect');
    expect(lastRect.x).not.toBeCloseTo(oldRect.x);
    const { x, y, width, height } = lastRect;
    const data = chart.handleLineHoverData(x + width / 2, y + height / 2, bars);
    expect(data.title).toBe('四月');
    expect(data.items).toMatchObject([
      { seriesName: '计划', dataIndex: 3, value: 4, isSelected: true },
      { seriesName: '实际', dataIndex: 3, value: 6, isSelected: false },
    ]);
  });

  test('横向柱的数值轴缩放保留全部类目，并上报缩放后的数值域', () => {
    vi.useFakeTimers();
    const { chart, bars } = renderBars({ xAxis: { type: 'value' } }, true);
    const onZoom = vi.fn();
    chart.on('dataZoom', undefined, onZoom);
    const [initialMin, initialMax] = bars[0].getValueDomain();

    chart.changeProgress(0, 1, 0.25, 0.75);
    flushChartZoom(chart);
    vi.advanceTimersByTime(10);

    expect(bars[0].pickOutPointInfo()[0].map(point => point.getXValue())).toEqual(categories);
    const [min, max] = bars[0].getValueDomain();
    expect(min).toBeGreaterThan(initialMin);
    expect(max).toBeLessThan(initialMax);
    expect(onZoom).toHaveBeenLastCalledWith({ type: 'dataZoom', start: 0, end: 1, startValue: min, endValue: max });
  });

  test('悬停柱内淡化另一系列，移出绘图区恢复两组颜色', () => {
    const { chart, context, bars } = renderBars({ tooltip: { triggerOn: 'mousemove' } });
    const target = bars[0].pickOutPointInfo()[0][0].getAdditionalDataByKey('barRect');
    const drawingContext = Object.assign(context, { fillStyle: '' });
    const fills: string[] = [];
    context.fill.mockImplementation(() => { fills.push(drawingContext.fillStyle); });
    function readPaintedColors() {
      fills.length = 0;
      bars.forEach(bar => bar.drawBars(context, [bar.pickOutPointInfo()[0][0]]));
      return fills;
    }

    chart.handleHoverListenerFun({ offsetX: target.x + target.width / 2, offsetY: target.y + target.height / 2 }, undefined);
    expect(readPaintedColors()).toEqual([hex2Rgba(colors[0], 1), hex2Rgba(colors[1], 0.1)]);

    chart.handleHoverListenerFun({ offsetX: -1, offsetY: -1 }, undefined);
    expect(readPaintedColors()).toEqual(colors.map(color => hex2Rgba(color, 1)));
  });

  test.each([false, true])('点击柱子发送类目与柱图事件，区外点击不发送（横向 %s）', (horizontal) => {
    const { chart, bars } = renderBars({
      tooltip: { triggerOn: 'none' },
      series: [{ type: 'bar', name: '计划', data: [3, -9, 2, 4, 2] }],
    }, horizontal, 1);
    const onCategory = vi.fn();
    const onBar = vi.fn();
    chart.on('click', 'xAxis.category', onCategory);
    chart.on('click', 'bar', onBar);
    try {
      const point = bars[0].pickOutPointInfo()[0][3];
      const { x, y, width, height } = point.getAdditionalDataByKey('barRect');
      const event = { offsetX: x + width / 2, offsetY: y + height / 2, stopPropagation: vi.fn() };
      chart.handleMouseClickListener(event);

      expect(onCategory).toHaveBeenCalledTimes(1);
      expect(onCategory).toHaveBeenCalledWith(expect.objectContaining({
        title: '四月', items: [expect.objectContaining({ dataIndex: 3, seriesName: '计划', value: 4, isSelected: true })],
      }));
      expect(onBar).toHaveBeenCalledTimes(1);
      expect(onBar).toHaveBeenCalledWith(expect.objectContaining({ lineData: point }));
      expect(event.stopPropagation).toHaveBeenCalledTimes(1);

      chart.handleMouseClickListener({ offsetX: -10, offsetY: -10, stopPropagation: vi.fn() });
      expect(onBar).toHaveBeenCalledTimes(1);
      expect(onCategory).toHaveBeenCalledTimes(1);
    } finally {
      chart.off('click', onBar);
      chart.off('click', onCategory);
    }
  });

  test.todo('[bar-click-empty-category] 点击空值类目不发送柱子点击事件');

  test('公开配置为各系列选择绘制插件，并把横向数值域和格式化器传给插件', () => {
    const format = vi.fn(({ data }) => `LCD ${data}`);
    const { chart, bars, context } = renderBars({
      series: [
        { type: 'bar', name: '虚线', data: [{ value: 3 }], plugin: 'dash_bar' },
        { type: 'bar', name: '区间', data: [{ min: 1, max: 5 }], plugin: 'min_max' },
        { type: 'bar', name: 'LCD', data: [5], plugin: {
          name: 'retro_lcd',
          config: {
            // @ts-expect-error [bar-retro-stripe-count-type] The public option omits the supported stripeCount.
            stripeCount: 4,
            stripeGap: 0,
            borderRadius: 0,
          },
          getTooltip: format,
        } },
      ],
    }, true, 3);

    expect(bars.map(bar => bar.getPlugin()?.constructor)).toEqual([DashBarPlugin, MinMaxBarPlugin, RetroLCDBarPlugin]);
    const lcd = bars[2].getPlugin() as RetroLCDBarPlugin;
    expect(lcd.getHorizontal()).toBe(true);
    expect(lcd.getConfig().stripeCount).toBe(4);
    const [point] = bars[2].pickOutPointInfo()[0];
    const coordinate = point.getPoint();
    const data = chart.handleLineHoverData(coordinate.x, coordinate.y, bars);
    expect(data.items.map(item => item.value)).toEqual([3, '1-5', 'LCD 5']);
    expect(format).toHaveBeenCalledWith({ data: 5 });

    context.rect.mockClear();
    bars[2].drawBars(context, [point]);
    const stripes = context.rect.mock.calls;
    expect(stripes.length).toBeGreaterThanOrEqual(4);
    expect(stripes[1][0]).toBeGreaterThan(stripes[0][0]);
    expect(stripes[1][1]).toBeCloseTo(stripes[0][1]);
  });

  test('缩放至单个类目时，点击仍返回该柱的原始索引', () => {
    const { chart, bars } = renderBars();
    chart.changeProgress(0.5, 0.5);
    flushChartZoom(chart);
    const points = bars[1].pickOutPointInfo()[0];
    expect(points.map(point => [point.getIndex(), point.getXValue(), point.getYValue()])).toEqual([[2, '三月', 13]]);

    const { x, y, width, height } = points[0].getAdditionalDataByKey('barRect');
    const onBar = vi.fn();
    chart.on('click', 'bar', onBar);
    try {
      chart.handleMouseClickListener({ offsetX: x + width / 2, offsetY: y + height / 2, stopPropagation: vi.fn() });
      expect(onBar).toHaveBeenCalledWith(expect.objectContaining({ lineData: points[0] }));
    } finally {
      chart.off('click', onBar);
    }
  });

  test('悬停数据标签切换背景，隐藏系列后标签退出命中和绘制', () => {
    const { bars: [bar], context } = renderBars({
      series: [{ type: 'bar', data: [3, null, null, null, null] }],
    }, false, 1);
    const formatter = vi.fn((value: number) => `值 ${value}`);
    bar.setSerieLabel({
      formatter, show: true, position: 'middle', padding: [2, 4], borderRadius: 2,
      backgroundColor: '#eeeeee', hoverBackgroundColor: '#bbbbbb',
    });
    const metrics = mockChartTextHeight();
    try {
      const label = bar.getTopLayerLocalElement();
      if (Array.isArray(label)) throw new Error('Expected a label layer');
      const layer = label as typeof label & { isInHover(point: { x: number; y: number }): boolean };
      const { x, y, width, height } = layer.getRect();
      const pointer = { x: x + width / 2, y: y + height / 2 };
      const drawingContext = Object.assign(context, { fillStyle: '' });
      const fills: string[] = [];
      context.fill.mockImplementation(() => { fills.push(drawingContext.fillStyle); });
      expect(formatter).toHaveBeenCalledWith(3, { value: 3, yValue: 3, index: 0 });
      expect(layer.isInHover(pointer)).toBe(true);
      layer.draw(context);
      expect(fills).toContain('#bbbbbb');

      expect(layer.isInHover({ x: -1, y: -1 })).toBe(false);
      fills.length = 0;
      layer.draw(context);
      expect(fills).toContain('#eeeeee');

      bar.setVisible(false, true);
      expect(layer.isInHover(pointer)).toBe(false);
      fills.length = 0;
      layer.draw(context);
      expect(fills).toEqual([]);
    } finally {
      metrics.mockRestore();
    }
  });

  test('仪表盘标签锚定到分组柱顶端，文字颜色使用柱子的阈值档位色', () => {
    const metrics = mockChartTextHeight();
    try {
      const { bars: [bar], context } = renderBars({
        series: [{ type: 'bar', data: [3, 8], thresholds: { steps: [{ color: '#0052d9' }, { value: 5, color: '#d54941' }] } }],
      }, false, 1);
      const formatter = vi.fn((value: number) => `用量 ${value}`);
      bar.setSerieLabel({ position: 'dashboard', show: true, formatter });
      const labels = bar.getTopLayerLocalElement();
      expect(labels).toHaveLength(2);
      if (!Array.isArray(labels)) throw new Error('Expected dashboard labels');
      const points = bar.pickOutPointInfo()[0].slice(0, 2);
      const anchor = points.map(point => {
        const { x, y, width } = point.getAdditionalDataByKey('barRect');
        return { x: x + width / 2, y };
      });
      expect(labels.map(label => label.getProps(['barConnect']))).toEqual(anchor);
      expect(labels.map(label => label.getProps(['color']))).toEqual(['#0052d9', '#d54941']);
      expect(formatter.mock.calls.map(([value]) => value)).toEqual([3, 8]);
      context.fillText.mockClear();
      labels.forEach((label, index) => {
        label.calculateLayout({ ...anchor[index], width: 120, height: 20 });
        label.draw(context);
      });
      expect(context.fillText.mock.calls.map(([text]) => text)).toEqual(['用量 3', '用量 8']);
    } finally {
      metrics.mockRestore();
    }
  });

  describe('[bar-dashboard-null-point] 仪表盘标签跳过空值并保留有效柱标签', () => {
    let verifyDefect: () => void;
    let verifyNormal: () => void;

    beforeEach(() => {
      const {
        bars: [bar],
      } = renderBars(
        {
          series: [{ type: 'bar', data: [3, null, 8, null, 1] }],
        },
        false,
        1,
      );
      bar.setSerieLabel({ position: 'dashboard', show: true });
      let failure: unknown;
      let labels: ReturnType<typeof bar.getTopLayerLocalElement>;
      try {
        labels = bar.getTopLayerLocalElement();
      } catch (error) {
        failure = error;
      }
      verifyNormal = () => {
        expect(failure).toBeInstanceOf(TypeError);
        expect(failure).toHaveProperty('message', "Cannot read properties of null (reading 'x')");
      };
      verifyDefect = () => {
        expect(failure).toBeUndefined();
        expect(labels).toHaveLength(3);
      };
    });

    test('场景准备与正常行为', () => {
      verifyNormal();
    });

    test.fails('目标缺陷断言', () => {
      verifyDefect();
    });
  });

  test.each([false, true])('柱子动画半程保留零基线，完成后恢复完整尺寸（横向 %s）', (horizontal) => {
    vi.useFakeTimers();
    const { bar, context } = renderSingleBar({ type: 'bar', data: [6, 4, 6, 4, 6] }, horizontal);
    const [point] = bar.pickOutPointInfo()[0];
    const rect = point.getAdditionalDataByKey('barRect') as BarRect;
    const coordinates = horizontal ? 0 : 1;
    const bounds = () => {
      context.moveTo.mockClear();
      context.lineTo.mockClear();
      bar.drawBars(context, [point]);
      const values = [...context.moveTo.mock.calls, ...context.lineTo.mock.calls].map(call => call[coordinates]);
      return [Math.min(...values), Math.max(...values)];
    };
    expect(bar.buildAnimation()).toBeUndefined();
    bar.setAnimation(true);
    const animation = bar.buildAnimation();
    expect(bar.buildAnimation()).toBe(animation);
    animation.resetTime();
    vi.advanceTimersByTime(100);
    animation.handle();

    const start = horizontal ? rect.x : rect.y;
    const size = horizontal ? rect.width : rect.height;
    const [halfStart, halfEnd] = bounds();
    expect(halfStart).toBeCloseTo(horizontal ? start : start + size / 2);
    expect(halfEnd).toBeCloseTo(horizontal ? start + size / 2 : start + size);

    vi.advanceTimersByTime(100);
    animation.handle();
    const [fullStart, fullEnd] = bounds();
    expect(fullStart).toBeCloseTo(start);
    expect(fullEnd).toBeCloseTo(start + size);
    bar.destroy();
    expect(bar.animationCore).toBeNull();
  });

  describe('[bar-negative-animation-baseline] 竖向负柱在动画半程从零基线向下延伸', () => {
    let verifyDefect: () => void;

    beforeEach(() => {
      vi.useFakeTimers();
      const { bar, context } = renderSingleBar({ type: 'bar', data: [-6, 4, 6, 4, 6] });
      const [point] = bar.pickOutPointInfo()[0];
      const rect = point.getAdditionalDataByKey('barRect') as BarRect;
      bar.setAnimation(true);
      const animation = bar.buildAnimation();
      animation.resetTime();
      vi.advanceTimersByTime(100);
      animation.handle();
      context.moveTo.mockClear();
      context.lineTo.mockClear();
      bar.drawBars(context, [point]);

      const ys = [...context.moveTo.mock.calls, ...context.lineTo.mock.calls].map(([, y]) => y);
      const observed = Math.min(...ys);
      verifyDefect = () => {
        expect(observed).toBeCloseTo(rect.y);
        expect(Math.max(...ys)).toBeCloseTo(rect.y + rect.height / 2);
      };
    });

    test('场景准备与正常行为', () => {
      expect(verifyDefect).toThrowError(expect.objectContaining({ name: 'AssertionError' }));
    });

    test.fails('目标缺陷断言', () => {
      verifyDefect();
    });
  });

  test('类目的上限背景和说明独立于柱值，隐藏后可通过 downplay 恢复', () => {
    const xAxis = {
      type: 'category' as const, data: categories, description: ['请求量'],
      maxData: [9, 0, null, 0, 0],
    };
    const { chart, bars: [bar], context } = renderBars({
      xAxis, series: [{ type: 'bar', data: [3, 5, 2, 6, 4] }],
    }, false, 1);
    const [first, second] = bar.pickOutPointInfo()[0];
    expect(first.getAdditionalDataByKey('maxDataPoint').y).toBeLessThan(first.getPoint().y);
    expect(second.getAdditionalDataByKey('maxDataPoint')).toBeUndefined();
    const point = first.getPoint();
    expect(chart.handleLineHoverData(point.x, point.y, [bar]).items[0].description).toBe('请求量');
    context.fill.mockClear();
    bar.drawBars(context, [first]);
    expect(context.fill).toHaveBeenCalledTimes(2);
    bar.highlight(true);
    expect(bar.isVisible()).toBe(false);
    bar.downplay();
    expect(bar.isVisible()).toBe(true);
  });

  test.each(['diagonal', 'backDiagonal', 'cross', 'dot'] as const)(
    '阈值纹理 %s 只创建一次，并叠加在柱子填充色上',
    (decal) => {
      const config = { mode: 'absolute' as const, steps: [{ color: '#0052d9' }, { value: 4, color: '#d54941' }], decal };
      const { bar, context } = renderSingleBar({ type: 'bar', name: '阈值', data: [2, 6, 3, 5, 1], thresholds: config });
      const [low, high] = bar.pickOutPointInfo()[0];
      const pattern = {};
      const canvas = Object.assign(context, { createPattern: vi.fn(() => pattern), fillStyle: undefined });
      const fills: unknown[] = [];
      context.fill.mockImplementation(() => { fills.push(canvas.fillStyle); });

      bar.drawBars(canvas, [low, high]);
      bar.drawBars(canvas, [high]);

      expect(canvas.createPattern).toHaveBeenCalledExactlyOnceWith(expect.any(HTMLCanvasElement), 'repeat');
      expect(fills.slice(-2)).toEqual(['#d54941', pattern]);
      expect(fills.filter(fill => fill === pattern)).toHaveLength(3);
      expect(fills).toContain('#0052d9');
    },
  );

  describe('[bar-global-category-mark-line] 全局类目标线接受字符串类目', () => {
    let verifyDefect: () => void;

    beforeEach(() => {
      const { chart, bars } = renderBars({ markLine: { data: [{ xAxis: '三月' }], lineStyle: markStyle } });
      const center = bars[1].pickOutPointInfo()[0][2].getPoint();
      const lines = getMarkLine(chart).configs[0].shapes.filter((shape) => shape instanceof LineShape);
      const observed = lines;
      verifyDefect = () => {
        expect(observed).toHaveLength(1);
        expect(lines[0].points.map((point) => point.x)).toEqual([center.x, center.x]);
      };
    });

    test('场景准备与正常行为', () => {
      expect(verifyDefect).toThrowError(expect.objectContaining({ name: 'AssertionError' }));
    });

    test.fails('目标缺陷断言', () => {
      verifyDefect();
    });
  });

  describe('[bar-global-peak-mark-line] 全局峰值标线投影经过分组中最高柱', () => {
    let verifyDefect: () => void;

    beforeEach(() => {
      const { chart, bars } = renderBars({ markLine: { data: [{ type: 'max' }], lineStyle: markStyle } });
      const peak = bars[1].pickOutPointInfo()[0][2].getPoint();
      const lines = getMarkLine(chart).configs[0].shapes.filter((shape) => shape instanceof LineShape);
      const observed = lines;
      verifyDefect = () => {
        expect(observed).toHaveLength(2);
        expect(
          lines.every((line) => line.points.some((point) => point.x === peak.x && point.y === peak.y)),
        ).toBe(true);
      };
    });

    test('场景准备与正常行为', () => {
      expect(verifyDefect).toThrowError(expect.objectContaining({ name: 'AssertionError' }));
    });

    test.fails('目标缺陷断言', () => {
      verifyDefect();
    });
  });
});

describe('柱状图顶部固定坐标轴', () => {
  test('固定容器复用 Canvas，使用堆叠和独立系列范围，并在销毁时移除', () => {
    const { chart, container, context, dispose } = createChartHarness('bar');
    const fixed = document.createElement('div');
    fixed.id = 'fixed-bar-axis';
    document.body.appendChild(fixed);
    const domRect = (width: number, height: number) => new DOMRect(0, 0, width, height);
    vi.spyOn(fixed, 'getBoundingClientRect').mockReturnValue(domRect(500, 48));
    vi.spyOn(container, 'getBoundingClientRect').mockReturnValue(domRect(640, 400));
    const axis = new TopFixedAxis(fixed.id);
    try {
      const params = {
        parentDom: container,
        bottomCanvas: chart.bottomCanvas,
        coordinate: { getCoordinateRect: () => ({ x: 40, y: 0, width: 440, height: 112 }) },
        xAxis: { type: 'value', interval: 5, axisLabel: { show: true } },
        options: { series: [{ stack: 'total', data: [7, 0] }, { stack: 'total', data: [8, 3] }, { data: [5, 9] }] },
      };
      axis.addTopFixedDiv(params);
      const canvas = axis.topFixedCanvas;
      expect(fixed.firstElementChild).toBe(canvas);
      expect(canvas.width / window.devicePixelRatio).toBe(500);
      expect(canvas.height / window.devicePixelRatio).toBe(48);
      expect(axis.getTopFixedCanvasCtx()).toBe(context);
      axis.addTopFixedDiv(params);
      expect(fixed.firstElementChild).toBe(canvas);

      context.fillText.mockClear();
      axis.drawAxis();
      expect(context.fillText.mock.calls.map(([label]) => String(label))).toEqual(expect.arrayContaining(['0', '5', '10', '15']));
      axis.setLowPercent(1 / 3);
      axis.setHightPercent(2 / 3);
      context.fillText.mockClear();
      axis.drawAxis();
      expect(context.fillText.mock.calls.map(([label]) => String(label))).toEqual(expect.arrayContaining(['5', '10']));
      expect(context.fillText.mock.calls.map(([label]) => String(label))).not.toContain('15');

      axis.destroy();
      expect(fixed.childElementCount).toBe(0);
    } finally {
      axis.destroy();
      fixed.remove();
      dispose();
    }
  });

  test('找不到固定容器时复用底层 Canvas，空系列仍可绘制默认值域', () => {
    const { chart, container, context, dispose } = createChartHarness('bar');
    const axis = new TopFixedAxis('missing-fixed-axis');
    try {
      axis.addTopFixedDiv({
        parentDom: container,
        bottomCanvas: chart.bottomCanvas,
        coordinate: { getCoordinateRect: () => ({ x: 20, y: 0, width: 480, height: 112 }) },
        xAxis: { type: 'value', interval: 25, axisLabel: { show: true } },
      });
      expect(axis.topFixedCanvas).toBe(chart.bottomCanvas);
      context.fillText.mockClear();
      axis.drawAxis();
      expect(context.fillText.mock.calls.map(([label]) => String(label))).toEqual(expect.arrayContaining(['0', '100']));
    } finally {
      axis.destroy();
      dispose();
    }
  });
});

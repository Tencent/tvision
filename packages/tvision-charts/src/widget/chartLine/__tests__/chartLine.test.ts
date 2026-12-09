// @vitest-environment jsdom
import { COLOR_SEMANTIC_ERROR } from 'tvision-token';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import {
  createChartHarness, flushChartZoom, mockChartTextHeight, stubUnmeasuredFontHeight,
} from '../../../../tests/support/chartHarness';
import { createCartesianDrawingHarness } from '../../../../tests/support/cartesianDrawingHarness';
import type { VisualMapOption } from '../../../export/visual-map';
import type { MarkLineOption } from '../../../export/mark-line';
import type { LineSeriesOption } from '../../../export/series/line';
import PointInfo from '../../../interface/pointInfo';
import { OptionManager } from '../../../option/optionManager';
import { GlobalMarkLine } from '../../../remark/markLine';
import { BubbleTextShape, LineShape } from '../../../remark/symbolShape';
import { CompareOperate, hex2Rgba } from '../../../utils/commonUtil';
import { getScaleMatrix } from '../../../utils/matrixUtil';
import BtnNode from '../BtnNode';
import ChartLine from '../chartLine';
import { ChartLineComponent } from '../chartLineComponent';

beforeEach(stubUnmeasuredFontHeight);

describe('折线图阈值与分段', () => {
  test.each([
    [CompareOperate.LT, -1, 'over'],
    [CompareOperate.LT, 11, 'normal'],
    [CompareOperate.GT, 11, 'over'],
    [CompareOperate.GT, 10, 'normal'],
    [CompareOperate.GT, 11, 'normal', 1],
  ])('阈值规则 %s 对 %s 使用 %s', (condition, value, expected, index = 0) => {
    const line = new ChartLine(null, { data: [] }, null);
    expect(line.getColorFromThreshold(value, [10], [0], index, [condition], 'normal', 'over')).toBe(expected);
  });

  test.each([[-2, 'over'], [0, 'normal'], [10, 'normal'], [11, 'over']])(
    '上下限同时启用时将 %s 着色为 %s',
    (value, expected) => {
      const line = new ChartLine(null, { data: [] }, null);
      const bound = [CompareOperate.LT, CompareOperate.GT];
      expect(line.getColorFromThreshold(value, [10], [0], 0, bound, 'normal', 'over')).toBe(expected);
    },
  );

  test.each([['40%', 0.4], ['140%', 1], [4, 0.2], [40, 0.5], [0, 1 / 3]] as const)(
    '柱形折线宽度 %s 根据类目间距归一化为 %s',
    (width, expected) => {
      const line = new ChartLine(null, { data: [] }, null);
      line.setPercent(width);
      expect(line.getWidthPercent({ x: 0, y: 0 }, { x: 20, y: 0 })).toBeCloseTo(expected);
    },
  );

  test('沿正向、反向和水平线段找到范围内的阈值交点', () => {
    const line = new ChartLine(null, { data: [] }, null);
    expect(line.calculateThresholdIntersection(0, 0, 10, 20, 5)).toEqual({ x: 2.5, y: 5 });
    expect(line.calculateThresholdIntersection(0, 20, 10, 0, 5)).toEqual({ x: 7.5, y: 5 });
    expect(line.calculateThresholdIntersection(0, 5, 10, 5, 5)).toEqual({ x: 5, y: 5 });
    expect(line.calculateThresholdIntersection(0, 5, 10, 5, 10)).toBeNull();
    expect(line.calculateThresholdIntersection(0, 0, 10, 20, 25)).toBeNull();
  });

  test('精确值优先于区间，分段按索引或数值选择，未命中使用配置色', () => {
    const options = new OptionManager();
    const pieces = [
      { gt: 0, lt: 2, color: 'blue' },
      { gte: 2, lte: 4, color: 'green' },
      { value: 9, color: 'red' },
    ];
    const line = new ChartLine(options, { data: [] }, null);
    const point = new PointInfo({ x: 0, y: 0 });
    point.setIndex(1);
    point.setValue(9);
    options.setOption({ visualMap: { dimension: 0, pieces, outOfRange: { color: 'gray' } } });

    line.findMatchingPiece(point);
    expect(point.getAdditionalDataByKey('pieceIndex')).toBe(2);
    expect(point.getAdditionalDataByKey('pieceColor')).toBe('red');

    point.setValue(4);
    line.findMatchingPiece(point);
    expect(point.getAdditionalDataByKey('pieceColor')).toBe('blue');

    options.setOption({ visualMap: { dimension: 1, pieces, outOfRange: { color: 'gray' } } });
    line.findMatchingPiece(point);
    expect(point.getAdditionalDataByKey('pieceColor')).toBe('green');

    point.setValue(5);
    line.findMatchingPiece(point);
    expect(point.getAdditionalDataByKey('pieceIndex')).toBe(-1);
    expect(point.getAdditionalDataByKey('pieceColor')).toBe('gray');
  });
});

describe('折线图绘制', () => {
  let harness: ReturnType<typeof createChartHarness> | undefined;
  afterEach(() => {
    harness?.dispose();
    harness = undefined;
  });

  type SeriesStyle = Partial<Pick<LineSeriesOption, 'smooth' | 'step' | 'areaStyle' | 'stack'>>;
  type NullMode = 'split' | 'connectNulls' | 'fullNulls';

  function drawLine(
    data: Array<number | null>,
    { mode = 'split', startIndex = 0, style, previousData }: {
      mode?: NullMode;
      startIndex?: number;
      style?: SeriesStyle;
      previousData?: number[];
    } = {},
  ) {
    const rect = { x: 0, y: -200, width: 100, height: 200 };
    const categories = data.map((_, index) => String(index));
    const series: LineSeriesOption[] = [{
      type: 'line', data, smooth: false, sampling: false, ...style,
      // @ts-expect-error [line-null-mode-types] The public type currently rejects true.
      connectNulls: mode === 'connectNulls',
      // @ts-expect-error [line-null-mode-types] The public type currently rejects true.
      fullNulls: mode === 'fullNulls',
    }];
    // Stacking depends on the chart-level series transform.
    const setup = () => {
      if (!previousData) {
        const { chart, context, eventHandler, optionManager } = createCartesianDrawingHarness(series, categories, rect);
        const [options] = optionManager.getOption().series;
        const line = new ChartLineComponent().createChart(optionManager, options, eventHandler, {
          chart, width: rect.width, height: rect.height, color: optionManager.getColorByIndex(0),
        });
        return { line, context };
      }
      series.unshift({
        type: 'line', data: previousData, smooth: false, sampling: false,
        connectNulls: false, fullNulls: false, stack: style?.stack,
      });
      harness = createChartHarness('line');
      const { chart, context } = harness;
      chart.setOption({
        animation: false,
        xAxis: { type: 'category', data: categories },
        yAxis: { type: 'value' },
        series,
      }, 'tvision');
      chart.eventHandler.batchRun();
      const lines = chart.dataContainer.getPipelines().filter((item): item is ChartLine => item instanceof ChartLine);
      return { line: lines[1], context };
    };
    const { line, context } = setup();
    expect(line).toBeDefined();
    line.setIndexRange(startIndex, data.length - 1, true);
    line.setMatrix(getScaleMatrix(10, -2), true);
    line.supportClip(false);
    line.calculatePointInfo(rect);

    for (const method of Object.values(context)) {
      if (vi.isMockFunction(method)) method.mockClear();
    }
    context.createLinearGradient().addColorStop.mockClear();
    context.createLinearGradient.mockClear();
    return { line, context };
  }

  test.each([
    ['split', [[10, -4], [40, -10]], 2],
    ['connectNulls', [[10, -4], [30, -8], [40, -10]], 3],
    ['fullNulls', [[10, -4], [20, 0], [30, -8], [40, -10]], 3],
  ] as const)('%s 按配置绘制空点两侧路径，并保留原数据下标', (mode, segments, strokes) => {
    const { line, context } = drawLine([1, 2, null, 4, 5], { mode });
    line.drawByPercent(context, 1);
    expect(line.getPointInfoList()[2].getPoint()).toBeNull();
    expect(line.getPointInfoList()[3].getIndex()).toBe(3);
    expect(context.lineTo.mock.calls).toEqual(segments);
    expect(context.stroke).toHaveBeenCalledTimes(strokes);
  });

  describe('[line-fill-gap-after-zoom] 缩放窗口的补零点落在窗口内部的正确类目', () => {
    let verifyDefect: () => void;

    beforeEach(() => {
      const { line, context } = drawLine([99, 1, 2, null, 4, 5], { mode: 'fullNulls', startIndex: 1 });
      line.drawByPercent(context, 1);
      expect(line.getPointInfoList()[0].getIndex()).toBe(1);
      const observed = context.lineTo.mock.calls;
      verifyDefect = () => {
        expect(observed).toContainEqual([20, 0]);
      };
    });

    test('场景准备与正常行为', () => {
      expect(verifyDefect).toThrowError(expect.objectContaining({ name: 'AssertionError' }));
    });

    test.fails('目标缺陷断言', () => {
      verifyDefect();
    });
  });
  test('平滑折线以贝塞尔曲线经过每个点', () => {
    const { line, context } = drawLine([3, 1, 4, 2], { style: { smooth: true } });
    line.drawByPercent(context, 1);

    expect(context.moveTo.mock.calls[0]).toEqual([0, -6]);
    expect(context.bezierCurveTo.mock.calls.map(call => call.slice(4))).toEqual([[10, -2], [20, -8], [30, -4]]);
    expect(context.bezierCurveTo.mock.calls.flat().every(Number.isFinite)).toBe(true);
    expect(context.lineTo).not.toHaveBeenCalled();
    expect(context.stroke).toHaveBeenCalled();
  });

  test('阶梯折线先水平延伸到下一类目，再垂直改变高度', () => {
    const { line, context } = drawLine([3, 1, 4], { style: { step: true } });
    line.drawByPercent(context, 1);

    expect(context.moveTo.mock.calls[0]).toEqual([0, -6]);
    expect(context.lineTo.mock.calls).toEqual([[10, -6], [10, -2], [20, -2], [20, -8]]);
    expect(context.bezierCurveTo).not.toHaveBeenCalled();
    expect(context.stroke).toHaveBeenCalledTimes(1);
  });

  test('面积填充按动画进度截取折线，并闭合到零基线', () => {
    const areaStyle = { opacity: 0.4 };
    const { line, context } = drawLine([3, 1, 4, 2], { style: { areaStyle } });
    const drawingContext = Object.assign(context, { fillStyle: '', globalAlpha: 1 });
    context.fill.mockImplementation(() => {
      expect(drawingContext.fillStyle).toBe(line.getColor());
      expect(drawingContext.globalAlpha).toBe(areaStyle.opacity);
    });
    line.supportClip(true);
    const { x, y, width, height } = line.getCoordinateRect();
    line.drawArea(drawingContext, 0.75);

    expect(context.rect).toHaveBeenCalledWith(x, y, width, height);
    expect(context.clip.mock.invocationCallOrder[0]).toBeLessThan(context.fill.mock.invocationCallOrder[0]);
    expect(context.moveTo.mock.calls).toEqual([[0, -6]]);
    expect(context.lineTo.mock.calls).toEqual([[10, -2], [20, -8], [20, 0], [10, 0], [0, 0]]);
    expect(context.closePath).toHaveBeenCalledTimes(1);
    expect(context.fill).toHaveBeenCalledTimes(1);
  });

  test('阶梯面积沿阶梯轮廓闭合，自动渐变从零基线延伸到最高点', () => {
    const { line, context } = drawLine([3, 1, 4], { style: { step: true, areaStyle: { gradient: true } } });
    line.drawArea(context, 1);

    expect(context.lineTo.mock.calls.slice(0, 4)).toEqual([[10, -6], [10, -2], [20, -2], [20, -8]]);
    expect(context.lineTo.mock.calls.at(-1)).toEqual([0, 0]);
    expect(context.closePath).toHaveBeenCalledTimes(1);
    expect(context.createLinearGradient.mock.calls).toEqual([[20, 0, 20, -8]]);
    expect(context.createLinearGradient.mock.results[0].value.addColorStop.mock.calls).toEqual([
      [1, line.getColor()], [0, '#fff'],
    ]);
    expect(context.fill).toHaveBeenCalledTimes(1);
  });

  test('平滑堆叠面积用上一系列的数据点作为填充下边界', () => {
    const { line, context } = drawLine([3, 1, 4], {
      previousData: [1, 2, 3], style: { smooth: true, stack: 'total', areaStyle: {} },
    });
    line.drawArea(context, 1);

    expect(context.moveTo.mock.calls).toEqual([[0, -8]]);
    expect(context.bezierCurveTo.mock.calls.map(call => call.slice(4))).toEqual([[10, -6], [20, -14]]);
    expect(context.lineTo.mock.calls).toEqual([[20, -6], [10, -4], [0, -2]]);
    expect(context.closePath).toHaveBeenCalledTimes(1);
    expect(context.fill).toHaveBeenCalledTimes(1);
  });

  test('未连接空点时分别闭合两侧面积', () => {
    const { line, context } = drawLine([3, 1, null, 2, 5], { style: { areaStyle: {} } });
    line.drawArea(context, 1);

    expect(context.moveTo.mock.calls).toEqual([[0, -6], [30, -4]]);
    expect(context.lineTo.mock.calls).toEqual([[10, -2], [10, 0], [0, 0], [40, -10], [40, 0], [30, 0]]);
    expect(context.closePath).toHaveBeenCalledTimes(2);
    expect(context.fill).toHaveBeenCalledTimes(2);
  });

  describe('[line-area-solid-color] 字符串填充颜色直接作为面积填充色', () => {
    let verifyDefect: () => void;

    beforeEach(() => {
      const color = '#345678';
      const { line, context } = drawLine([3, 1, 4], { style: { areaStyle: { color } } });
      const drawingContext = Object.assign(context, { fillStyle: '' });
      line.drawArea(drawingContext, 1);

      expect(context.fill).toHaveBeenCalledTimes(1);
      const observed = drawingContext.fillStyle;
      verifyDefect = () => {
        expect(observed).toBe(color);
      };
    });

    test('场景准备与正常行为', () => {
      expect(verifyDefect).toThrowError(expect.objectContaining({ name: 'AssertionError' }));
    });

    test.fails('目标缺陷断言', () => {
      verifyDefect();
    });
  });

  describe('[line-step-null-point] 阶梯折线在空点两侧绘制独立路径', () => {
    let verifyDefect: () => void;
    let verifyNormal: () => void;

    beforeEach(() => {
      const { line, context } = drawLine([3, 1, 4, null, 2, 5, 3], { style: { step: true } });
      let failure: unknown;
      try {
        line.drawByPercent(context, 1);
      } catch (error) {
        failure = error;
      }
      verifyNormal = () => {
        expect(failure).toBeInstanceOf(TypeError);
        expect(failure).toHaveProperty('message', "Cannot read properties of null (reading 'x')");
      };
      verifyDefect = () => {
        expect(failure).toBeUndefined();
        expect(context.moveTo.mock.calls).toEqual([
          [0, -6],
          [40, -4],
        ]);
        expect(context.stroke).toHaveBeenCalledTimes(2);
      };
    });

    test('场景准备与正常行为', () => {
      verifyNormal();
    });

    test.fails('目标缺陷断言', () => {
      verifyDefect();
    });
  });

  describe('[line-gradient-area-null-point] 渐变面积在空点两侧分别填充', () => {
    let verifyDefect: () => void;
    let verifyNormal: () => void;

    beforeEach(() => {
      const { line, context } = drawLine([3, 1, null, 2, 5], { style: { areaStyle: { gradient: true } } });
      let failure: unknown;
      try {
        line.drawArea(context, 1);
      } catch (error) {
        failure = error;
      }
      verifyNormal = () => {
        expect(failure).toBeInstanceOf(TypeError);
        expect(failure).toHaveProperty('message', "Cannot read properties of null (reading 'y')");
      };
      verifyDefect = () => {
        expect(failure).toBeUndefined();
        expect(context.moveTo.mock.calls).toEqual([
          [0, -6],
          [30, -4],
        ]);
        expect(context.fill).toHaveBeenCalledTimes(2);
      };
    });

    test('场景准备与正常行为', () => {
      verifyNormal();
    });

    test.fails('目标缺陷断言', () => {
      verifyDefect();
    });
  });

  describe('[line-connect-area-canvas-state] 连接空点的面积绘制会恢复画布状态', () => {
    let verifyDefect: () => void;

    beforeEach(() => {
      const { line, context } = drawLine([3, 1, null, 2, 5], {
        mode: 'connectNulls',
        style: { areaStyle: {} },
      });
      line.drawArea(context, 1);

      expect(context.fill).toHaveBeenCalledTimes(3);
      const observed = context.restore;
      verifyDefect = () => {
        expect(observed).toHaveBeenCalledTimes(context.save.mock.calls.length);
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

describe('折线图标线、缩放与悬停', () => {
  let harness: ReturnType<typeof createChartHarness> | undefined;
  afterEach(() => {
    harness?.dispose();
    harness = undefined;
  });

  function renderLines(
    options: Partial<Parameters<ReturnType<typeof createChartHarness>['chart']['setOption']>[0]>
      & { visualMap?: VisualMapOption } = {},
    series: Array<Partial<LineSeriesOption>> = [{}],
  ) {
    harness = createChartHarness('line');
    const { chart, context } = harness;
    const yAxis = { type: 'value' as const, min: -10, max: 20 };
    chart.setOption({
      animation: false,
      xAxis: { type: 'category', data: ['A', 'B', 'C', 'D', 'E'] },
      yAxis,
      tooltip: { triggerOn: 'none' },
      ...options,
      series: series.map(overrides => ({
        type: 'line', name: '延迟', data: [18, 3, 7.25, 5, -4], smooth: false, sampling: false,
        connectNulls: false, fullNulls: false, ...overrides,
      })),
    }, 'tvision');
    chart.eventHandler.batchRun();
    const lines = chart.dataContainer.getPipelines().filter((item): item is ChartLine => item instanceof ChartLine);
    expect(lines).toHaveLength(series.length);
    return { chart, context, lines };
  }

  const markStyle = { normal: { color: '#0052d9', width: 2, opacity: 1, type: 'dashed' as const } };

  function recordSeriesMarkLine(line: ChartLine, context: ReturnType<typeof createChartHarness>['context']) {
    const strokes: number[][] = [];
    context.moveTo.mockClear();
    context.lineTo.mockClear();
    let previousLineCalls = 0;
    context.stroke.mockImplementation(() => {
      if (context.lineTo.mock.calls.length > previousLineCalls) {
        strokes.push([...context.moveTo.mock.lastCall, ...context.lineTo.mock.lastCall]);
        previousLineCalls = context.lineTo.mock.calls.length;
      }
    });
    context.arc.mockClear();
    context.fillText.mockClear();
    try {
      line.drawMarkLine(context);
    } finally {
      context.stroke.mockReset();
    }
    return strokes;
  }

  test('数值标线在指定高度横跨绘图区，并绘制两个圆形端点', () => {
    const markLine: MarkLineOption = { data: [{ yAxis: 5 }], lineStyle: markStyle, symbol: 'circle' };
    const { context, lines: [line] } = renderLines({}, [{ markLine }]);
    const point = line.getPointInfoList()[3].getPoint();
    const segments = recordSeriesMarkLine(line, context);

    expect(segments).toHaveLength(1);
    const [x1, y1, x2, y2] = segments[0];
    expect(y1).toBeCloseTo(point.y);
    expect(y2).toBeCloseTo(point.y);
    expect(Math.min(x1, x2)).toBeLessThan(point.x);
    expect(Math.max(x1, x2)).toBeGreaterThan(point.x);
    expect(context.arc.mock.calls.map(call => call.slice(0, 2))).toEqual([[x1, y1], [x2, y2]]);
  });

  const zoomOptions = { dataZoom: [{ start: 0, end: 100 }, { type: 'inside', show: true, showResetBtn: true }] };

  test('缩放后保留原始下标与提示类目，点击重置还原全量数据', () => {
    const { chart, lines: [line] } = renderLines(zoomOptions);
    const onZoom = vi.fn();
    chart.on('dataZoom', undefined, onZoom);

    chart.changeProgress(0.25, 0.75);
    flushChartZoom(chart);
    expect(onZoom).toHaveBeenLastCalledWith({
      type: 'dataZoom', start: 0.25, end: 0.75, startValue: 'B', endValue: 'D',
    });
    expect(line.getPointInfoList().map(point => [point.getIndex(), point.getXValue()])).toEqual([
      [1, 'B'], [2, 'C'], [3, 'D'],
    ]);
    const point = line.getPointInfoList()[1].getPoint();
    expect(chart.handleLineHoverData(point.x, point.y, [line])).toMatchObject({
      title: 'C', items: [{ dataIndex: 2, value: 7.25 }],
    });

    const reset = chart.dataContainer.getAttachments().find((item): item is BtnNode => item instanceof BtnNode);
    expect(reset.isVisible()).toBe(true);
    const { x, y, width, height } = reset.getRect();
    chart.handleMouseClickListener({
      offsetX: x + width / 2, offsetY: y + height / 2, stopPropagation: vi.fn(),
    });
    flushChartZoom(chart);

    expect(reset.isVisible()).toBe(false);
    expect(onZoom).toHaveBeenLastCalledWith({ type: 'dataZoom', start: 0, end: 1, startValue: 'A', endValue: 'E' });
    expect(line.getPointInfoList().map(point => point.getIndex())).toEqual([0, 1, 2, 3, 4]);
  });

  test('采样保留窗口端点和局部极值，悬停仍能读到被省略的原始点', () => {
    const values = [6, 8, 7, 5, 4, 7, 1, 12, 6, 4, 5, 8, 7, 3, 8, 13, 5, 9, 2, 6, 5, 8, 9, 1];
    const categories = values.map((_, index) => `点 ${index}`);
    const { chart, context, lines: [line] } = renderLines({
      ...zoomOptions, xAxis: { type: 'category', data: categories },
    }, [{ sampling: true, data: values }]);
    chart.changeProgress(4 / 23, 19 / 23);
    flushChartZoom(chart);
    line.calculatePointInfo(line.calculatePointRect, 2);

    const points = line.getPointInfoList();
    expect(points.map(point => point.getIndex())).toEqual(Array.from({ length: 16 }, (_, index) => index + 4));
    const pixelToIndex = new Map(points.map(point => [point.getPoint().x, point.getIndex()]));
    context.moveTo.mockClear();
    context.lineTo.mockClear();
    line.drawByPercent(context, 1);
    const drawn = [...context.moveTo.mock.calls, ...context.lineTo.mock.calls].map(([x]) => pixelToIndex.get(x));
    expect(drawn).toEqual([...drawn].sort((a, b) => a - b));
    expect(drawn).toEqual(expect.arrayContaining([4, 6, 7, 11, 12, 15, 18, 19]));
    expect(drawn.length).toBeLessThan(points.length);
    const omitted = points.find(point => !drawn.includes(point.getIndex()));
    const { x, y } = omitted.getPoint();
    const raw = line.getPointInfo(x, y);
    expect([raw.getIndex(), raw.getXValue(), raw.getYValue()]).toEqual([
      omitted.getIndex(), categories[omitted.getIndex()], values[omitted.getIndex()],
    ]);
    const previousDrawIndex = drawn.findLastIndex(index => index < omitted.getIndex());
    expect(line.toDrawListIndex(omitted.getIndex() - 4)).toBe(previousDrawIndex);
    expect(line.toDrawListIndex(-1)).toBe(0);
    expect(line.toDrawListIndex(points.length)).toBe(drawn.length - 1);

    line.setOptimization('none');
    line.calculatePointInfo(line.calculatePointRect, 2);
    context.moveTo.mockClear();
    context.lineTo.mockClear();
    line.drawByPercent(context, 1);
    expect(context.moveTo.mock.calls.length + context.lineTo.mock.calls.length).toBe(points.length);
  });

  test.each([[0, 'A', 0], [1, 'E', 4]])('缩放可收缩到边缘单点 %s，且绘制与提示保留类目', (offset, label, index) => {
    const { chart, context, lines: [line] } = renderLines(zoomOptions, [{
      sampling: true, data: [3, 5, 19, 2, 7],
      markLine: { data: [{ type: 'max' }], lineStyle: markStyle },
    }]);
    chart.changeProgress(offset, offset);
    flushChartZoom(chart);
    const points = line.getPointInfoList();
    expect(points.map(point => [point.getIndex(), point.getXValue()])).toEqual([[index, label]]);
    const point = points[0].getPoint();
    expect(chart.handleLineHoverData(point.x, point.y, [line])).toMatchObject({
      title: label, items: [{ dataIndex: index }],
    });
    context.arc.mockClear();
    context.fillText.mockClear();
    line.draw(context as unknown as CanvasRenderingContext2D);
    expect(context.arc).toHaveBeenCalledWith(point.x, point.y, expect.any(Number), 0, Math.PI * 2);
    expect(context.fillText).not.toHaveBeenCalled();

    const reset = chart.dataContainer.getAttachments().find((item): item is BtnNode => item instanceof BtnNode);
    context.clearRect.mockClear();
    reset.draw(context);
    expect(context.fillText).toHaveBeenCalledWith('重置', expect.any(Number), expect.any(Number));
    const rect = reset.getRect();
    expect(reset.isSelected(rect)).toBe(true);
    reset.clearRect(context);
    expect(context.clearRect).toHaveBeenCalledWith(rect.x, rect.y, rect.width, rect.height);
  });

  test('内存优先模式仍绘制缩放窗口内的完整曲线', () => {
    const memoryOption = { memoryPriority: true };
    const { chart, context, lines: [line] } = renderLines(zoomOptions, [memoryOption as Partial<LineSeriesOption>]);
    chart.changeProgress(0.25, 0.75);
    flushChartZoom(chart);
    const end = line.getPointInfoByIndex(2).getPoint();
    context.lineTo.mockClear();
    line.draw(context as unknown as CanvasRenderingContext2D);
    expect(context.lineTo).toHaveBeenCalledWith(end.x, end.y);
  });

  describe('[line-memory-priority-points] 内存优先模式绘制后按当前窗口重建查询数据', () => {
    let verifyDefect: () => void;

    beforeEach(() => {
      const memoryOption = { memoryPriority: true };
      const {
        chart,
        context,
        lines: [line],
      } = renderLines(zoomOptions, [memoryOption as Partial<LineSeriesOption>]);
      chart.changeProgress(0.25, 0.75);
      flushChartZoom(chart);
      line.draw(context as unknown as CanvasRenderingContext2D);

      const observed = line.getPointInfoList().map((point) => point.getIndex());
      verifyDefect = () => {
        expect(observed).toEqual([1, 2, 3]);
      };
    });

    test('场景准备与正常行为', () => {
      expect(verifyDefect).toThrowError(expect.objectContaining({ name: 'AssertionError' }));
    });

    test.fails('目标缺陷断言', () => {
      verifyDefect();
    });
  });

  test('混合折线按柱顶排序，只预绘制动画窗口内的柱', () => {
    const { chart, context, lines: [base, top] } = renderLines({}, [
      { name: '底层', stack: '总量', showType: ['bar'], data: [2, 2, 3, 4, 5] },
      { name: '顶层', stack: '总量', showType: ['bar', 'line'], data: [0, 2, 3, 4, 5] },
    ]);
    base.drawPercent = 0.5;
    top.drawPercent = 0.5;
    const order: string[] = [];
    const record = (line: ChartLine) => {
      const draw = line.drawBarByIndex.bind(line);
      vi.spyOn(line, 'drawBarByIndex').mockImplementation((ctx, index) => {
        order.push(`${line.getName()} ${index}`);
        draw(ctx, index);
      });
    };
    record(base);
    record(top);
    new ChartLineComponent().beforeDraw({ chart, canvasContext: context as unknown as CanvasRenderingContext2D });
    expect(order).toEqual(['顶层 0', '底层 0', '顶层 1', '底层 1', '顶层 2', '底层 2']);
  });

  describe('[line-mixed-bar-animation-window] 普通折线不会把动画窗口错误地传给柱形系列', () => {
    let verifyDefect: () => void;

    beforeEach(() => {
      const {
        chart,
        context,
        lines: [line, bar],
      } = renderLines({}, [
        { name: '普通', showType: ['line'] },
        { name: '柱形', showType: ['bar'] },
      ]);
      line.drawPercent = 1;
      bar.drawPercent = 0.5;
      const draw = vi.spyOn(bar, 'drawBarByIndex');
      new ChartLineComponent().beforeDraw({
        chart,
        canvasContext: context as unknown as CanvasRenderingContext2D,
      });

      const observed = draw.mock.calls.map(([, index]) => index);
      verifyDefect = () => {
        expect(observed).toEqual([0, 1, 2]);
      };
    });

    test('场景准备与正常行为', () => {
      expect(verifyDefect).toThrowError(expect.objectContaining({ name: 'AssertionError' }));
    });

    test.fails('目标缺陷断言', () => {
      verifyDefect();
    });
  });

  test('横向类目折线的悬停索引和说明按原数据保留', () => {
    const yAxis = { type: 'category' as const, data: ['甲', '乙', '丙', '丁', '戊'], description: ['一组', '二组', '三组'] };
    const { chart, lines: [line] } = renderLines({ xAxis: { type: 'value' }, yAxis });
    const point = line.getPointInfoList()[2];
    expect(point.getAdditionalDataByKey('description')).toBe('三组');
    expect(chart.handleLineHoverData(point.getPoint().x, point.getPoint().y, [line])).toMatchObject({
      title: '丙', items: [{ dataIndex: 2, value: 7.25 }],
    });
  });

  test('高亮切换绘制颜色与层级，取消高亮后恢复初始颜色和可见性', () => {
    const initial = '#0052d9';
    const { lines: [line] } = renderLines({}, [{ color: initial }]);
    line.highlight(true);
    expect(line.getColor()).toBe(hex2Rgba(initial));
    expect(line.getLevel()).toBe(-1);
    line.highlight(false);
    expect(line.getColor()).toBe(initial);
    expect(line.getLevel()).toBe(1);

    line.setColor('#d54941', true);
    line.setVisible(false, true);
    line.downplay();
    expect(line.getColor()).toBe(initial);
    expect(line.isVisible()).toBe(true);
  });

  test('自动标签间隔在可用空间不足时保留可读标签', () => {
    const { context, lines: [line] } = renderLines();
    const first = '01 The quick brown fox jumps over the lazy dog';
    line.setSerieLabel({
      show: true, position: 'left', color: '#333333',
      formatter: (point: PointInfo) => point.getIndex() === 0 ? first : `0${point.getIndex() + 1} The quick brown fox jumps over the lazy dog`,
    });
    const metrics = mockChartTextHeight();
    try {
      const layer = line.getTopLayerLocalElement();
      context.fillText.mockClear();
      layer.draw(context);
      const texts = context.fillText.mock.calls.map(([text]) => text);
      expect(texts).toContain(first);
      expect(texts.length).toBeLessThan(5);
      expect(layer.getRect().width).toBeGreaterThan(0);
    } finally {
      metrics.mockRestore();
    }
  });

  test('峰值标线向两轴投影，标签使用指定精度', () => {
    const formatter = vi.fn(({ xValue, value }) => `(${xValue}, ${value.toFixed(1)})`);
    const markLine: MarkLineOption = { data: [{ type: 'max' }], lineStyle: markStyle, label: { formatter } };
    const { context, lines: [line] } = renderLines({}, [{ data: [2, 3, 7.25, 5, -4], markLine }]);
    const peak = line.getPointInfoList()[2].getPoint();
    expect(recordSeriesMarkLine(line, context)).toEqual(expect.arrayContaining([
      [expect.any(Number), peak.y, peak.x, peak.y],
      [peak.x, peak.y, peak.x, expect.any(Number)],
    ]));
    expect(context.fillText.mock.calls.some(([text]) => String(text).includes('(C, 7.3)'))).toBe(true);
    expect(formatter).toHaveBeenCalledWith({ xValue: 'C', yValue: 7.25, value: 7.25 });
  });

  test.each([0, 4])('类目标线标签绘制背景并将文本约束在画布内（圆角 %s）', (borderRadius) => {
    const label = { formatter: () => '发布', backgroundColor: '#eeeeee', borderRadius, padding: [3, 6] };
    const { context, lines: [line] } = renderLines({}, [{
      markLine: { data: [{ xAxis: 'E' }], lineStyle: markStyle, label },
    }]);
    context.rect.mockClear();
    context.quadraticCurveTo.mockClear();
    const drawingContext = Object.assign(context, { fillStyle: '' });
    const backgrounds: string[] = [];
    context.fill.mockImplementation(() => { backgrounds.push(drawingContext.fillStyle); });
    recordSeriesMarkLine(line, context);

    expect(backgrounds).toContain('#eeeeee');
    const text = context.fillText.mock.calls.filter(([value]) => value === '发布');
    expect(text.length).toBeGreaterThan(0);
    expect(text.every(([, x]) => x > 0 && x < line.width)).toBe(true);
    if (borderRadius) expect(context.quadraticCurveTo).toHaveBeenCalled();
    else expect(context.rect).toHaveBeenCalled();
  });

  test('全局峰值标线跨系列取最大值，标签收到对应类目和数值', () => {
    const formatter = vi.fn(() => '全局峰值');
    const { chart, context, lines } = renderLines({
      markLine: { data: [{ type: 'max' }], lineStyle: markStyle, precision: 1, label: { formatter } },
    }, [
      { name: '延迟', data: [3, 4, 5, 10, 7] },
      { name: '吞吐量', data: [8, 9, 15.25, 12, 11] },
    ]);
    const mark = chart.operatorLayer.list.data.find((item): item is GlobalMarkLine => item instanceof GlobalMarkLine);
    expect(mark).toBeDefined();
    const peak = lines[1].getPointInfoList()[2].getPoint();
    const projections = mark.configs[0].shapes.filter(shape => shape instanceof LineShape);
    expect(projections).toHaveLength(2);
    expect(projections.map(shape => shape.points[1])).toEqual([peak, peak]);
    expect(formatter).toHaveBeenLastCalledWith({ xValue: 'C', yValue: '15.3' });
    const bubble = mark.configs[0].shapes.find(shape => shape instanceof BubbleTextShape);
    expect(bubble.label).toBe('全局峰值');

    context.clip.mockClear();
    context.setLineDash.mockClear();
    mark.draw(context);
    expect(context.clip).toHaveBeenCalledTimes(2);
    expect(context.setLineDash.mock.calls).toEqual([[[4, 4]], [[4, 4]]]);
  });

  test.todo('[line-series-peak-after-zoom] 窗口排除旧峰值时标记当前峰值');

  test('折线命中优先于图例悬停，离开绘图区后恢复图例状态', () => {
    const focus = { focus: 'series' as const };
    const { chart, lines } = renderLines({}, [
      { name: '延迟', emphasis: focus, lineStyle: { opacity: 0.8 } },
      { name: '吞吐量', emphasis: focus, lineStyle: { opacity: 0.6 }, data: [11, 10, 9, 8, 7] },
      { name: '对照', lineStyle: { opacity: 0.5 }, data: [0, 1, 2, 3, 4] },
    ]);
    const opacities = () => lines.map(line => line.lineOpacity);
    const initial = opacities();
    chart.legendHoverAction('吞吐量');
    expect(opacities()).toEqual([initial[0] * 0.15, initial[1], initial[2]]);

    const point = lines[0].getPointInfoList()[2].getPoint();
    chart.handleSeriesFocusHover({ offsetX: point.x, offsetY: point.y });
    expect(opacities()).toEqual([initial[0], initial[1] * 0.15, initial[2]]);

    chart.handleSeriesFocusHover({ offsetX: -1, offsetY: -1 });
    expect(opacities()).toEqual([initial[0] * 0.15, initial[1], initial[2]]);
    chart.leaveCanvas();
    expect(opacities()).toEqual(initial);
  });

  test.each([false, true])('悬停命中线段时只加粗配置的数值段（平滑 %s）', (smooth) => {
    const { chart, context, lines: [line] } = renderLines({
      visualMap: {
        dimension: 1,
        pieces: [{ lte: 5, color: '#0052d9' }, { gt: 5, color: '#d54941', hoverBold: { enable: true, lineWidth: 6 } }],
      },
    }, [{ smooth, data: [2, 9, 12, 3, 2] }]);
    const first = line.getPointInfoList()[1].getPoint();
    const second = line.getPointInfoList()[2].getPoint();
    const hit = { offsetX: (first.x + second.x) / 2, offsetY: (first.y + second.y) / 2 };
    const isPointInStroke = vi.fn(() => true);
    const drawingContext = Object.assign(context, { isPointInStroke, lineWidth: 1 });
    chart.handleVisualMapHoverBold(hit);

    expect(isPointInStroke).toHaveBeenCalledWith(hit.offsetX * window.devicePixelRatio, hit.offsetY * window.devicePixelRatio);
    expect(line.hoveredPiece).toMatchObject({ pieceIndex: 1, startIndex: 1 });
    const widths: number[] = [];
    context.stroke.mockImplementation(() => { widths.push(drawingContext.lineWidth); });
    context.clip.mockClear();
    line.drawByPercent(context, 1);
    expect(widths).toContain(6);
    expect(context.clip).toHaveBeenCalled();

    chart.handleVisualMapHoverBold({ offsetX: -1, offsetY: -1 });
    expect(line.hoveredPiece).toBeNull();
    widths.length = 0;
    line.drawByPercent(context, 1);
    expect(widths).not.toContain(6);
  });

  test('缩放后按原始类目下标匹配高亮分段，离开该段即清除', () => {
    const { chart, context, lines: [line] } = renderLines({
      ...zoomOptions,
      visualMap: {
        dimension: 0,
        pieces: [
          { lt: 2, color: '#0052d9' },
          { gte: 2, lt: 4, color: '#d54941', hoverBold: { enable: true } },
          { gte: 4, color: '#0052d9' },
        ],
      },
    }, [{ data: [2, 4, 6, 8, 10], lineStyle: { width: 3 } }]);
    chart.changeProgress(0.25, 1);
    flushChartZoom(chart);
    const [b, c, d, e] = line.getPointInfoList().map(info => info.getPoint());
    const isPointInStroke = vi.fn(() => true);
    const drawingContext = Object.assign(context, { isPointInStroke, lineWidth: 1 });
    const moveBetween = (from: typeof b, to: typeof b) => chart.handleVisualMapHoverBold({
      offsetX: (from.x + to.x) / 2, offsetY: (from.y + to.y) / 2,
    });

    moveBetween(b, c);
    expect(line.hoveredPiece).toEqual({ pieceIndex: 1, startIndex: 0, hitValue: 2 });
    const hovered = line.hoveredPiece;
    moveBetween(b, c);
    expect(line.hoveredPiece).toBe(hovered);

    const widths: number[] = [];
    context.stroke.mockImplementation(() => { widths.push(drawingContext.lineWidth); });
    context.rect.mockClear();
    line.drawByPercent(context, 1);
    expect(widths).toContain(6);
    expect(context.rect.mock.calls.some(([x, , width]) => Math.abs(x - c.x) < 0.01 && width > d.x - c.x)).toBe(true);

    isPointInStroke.mockReturnValue(false);
    moveBetween(d, e);
    expect(line.hoveredPiece).toBeNull();
  });

  test('悬停中间类目时提示显示各可见系列，跳过该类目的空值', () => {
    const { chart, lines } = renderLines({ tooltip: { triggerOn: 'mousemove' } }, [
      { name: '延迟' }, { name: '空值', data: [1, 2, null, 4, 5] }, { name: '吞吐量', data: [3, 5, 8, 10, 13] },
    ]);
    const tooltip = vi.fn();
    chart.on('tooltipShow', 'xAxis.category', tooltip);
    const point = lines[0].getPointInfoList()[2].getPoint();
    chart.handleHoverListenerFun({ offsetX: point.x, offsetY: point.y }, undefined);

    expect(tooltip).toHaveBeenCalled();
    const data = chart.handleLineHoverData(point.x, point.y, lines);
    expect(data).toMatchObject({
      title: 'C',
      items: [{ seriesName: '延迟', dataIndex: 2, value: 7.25 }, { seriesName: '吞吐量', dataIndex: 2, value: 8 }],
    });
    chart.leaveCanvas();
  });

  test('动态阈值为越界线段着色，阈值内恢复系列颜色并使用裁剪', () => {
    const color = '#0052d9';
    const { chart, context, lines: [line] } = renderLines({
      yAxis: { type: 'value', threshold: {
        upperBoundValue: [8, 8, 8, 8, 8],
        lowerBoundValue: [2, 2, 2, 2, 2],
      } },
    }, [{ color, data: [5, 10, 5, 0, 5] }]);
    chart.draw();
    expect(line.viewClip).toBeDefined();
    expect(line.getPointInfoList().map(point => point.getAdditionalDataByKey('color'))).toEqual([
      color, 'red', color, 'red', color,
    ]);
    const shadow = line.viewClip.getShadowCanvas(line.viewClip.outerWidth, line.viewClip.outerHeight);
    const sizing = vi.spyOn(shadow, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, 640, 400));
    const strokes: string[] = [];
    const drawingContext = Object.assign(context, { strokeStyle: '' });
    context.stroke.mockImplementation(() => { strokes.push(drawingContext.strokeStyle); });
    context.clip.mockClear();
    context.drawImage.mockClear();
    try {
      line.drawByPercent(context, 1);
    } finally {
      sizing.mockRestore();
    }

    expect(strokes).toEqual(expect.arrayContaining([hex2Rgba(color, 1), hex2Rgba(COLOR_SEMANTIC_ERROR, 1)]));
    expect(context.clip.mock.calls.length).toBeGreaterThanOrEqual(3);
    expect(context.drawImage).toHaveBeenCalled();
  });

  test('点击折线时选择距离最近的系列，绘图区外不触发回调', () => {
    const { chart, lines } = renderLines({}, [
      { name: '低值', data: [2, 2, 2, 2, 2] }, { name: '高值', data: [11, 12, 13, 14, 15] },
    ]);
    const onLine = vi.fn();
    chart.on('click', 'line', onLine);
    try {
      const point = lines[1].getPointInfoList()[2].getPoint();
      const click = { offsetX: point.x, offsetY: point.y, stopPropagation: vi.fn() };
      chart.handleMouseClickListener(click);

      expect(onLine).toHaveBeenCalledTimes(1);
      expect(onLine).toHaveBeenCalledWith(expect.objectContaining({
        lineData: expect.objectContaining({ seriesName: '高值', value: 13, dataIndex: 2, serialIndex: 1 }),
      }));
      expect(click.stopPropagation).toHaveBeenCalledTimes(1);
      chart.handleMouseClickListener({ offsetX: -1, offsetY: -1, stopPropagation: vi.fn() });
      expect(onLine).toHaveBeenCalledTimes(1);
    } finally {
      chart.off('click', onLine);
    }
  });

  describe('[line-click-first-series-null] 点击有效折线时跳过同类目的空值系列', () => {
    let verifyDefect: () => void;

    beforeEach(() => {
      const { chart, lines } = renderLines({}, [
        { name: '空值', data: [2, 2, null, 2, 2] },
        { name: '有效值', data: [11, 12, 13, 14, 15] },
      ]);
      const onLine = vi.fn();
      chart.on('click', 'line', onLine);
      try {
        const point = lines[1].getPointInfoList()[2].getPoint();
        chart.handleMouseClickListener({ offsetX: point.x, offsetY: point.y, stopPropagation: vi.fn() });
        const observed = onLine;
        verifyDefect = () => {
          expect(observed).toHaveBeenCalledWith(
            expect.objectContaining({
              lineData: expect.objectContaining({ seriesName: '有效值', value: 13 }),
            }),
          );
        };
      } finally {
        chart.off('click', onLine);
      }
    });

    test('场景准备与正常行为', () => {
      expect(verifyDefect).toThrowError(expect.objectContaining({ name: 'AssertionError' }));
    });

    test.fails('目标缺陷断言', () => {
      verifyDefect();
    });
  });

  test.each(['scatter', 'scatter-triangle'])('%s 标记使用分段色，空点不绘制', (shape) => {
    const low = '#0052d9';
    const high = '#d54941';
    const { context, lines: [line] } = renderLines({
      visualMap: { dimension: 0, pieces: [{ lt: 2, color: low }, { value: 9, color: high }, { gt: 2, color: low }] },
    }, [{ showType: [shape], data: [2, null, 9, null, 2] }]);
    const drawingContext = Object.assign(context, { fillStyle: '', globalAlpha: 1 });
    const paints: string[] = [];
    context.fill.mockImplementation(() => { paints.push(drawingContext.fillStyle); });
    context.arc.mockClear();
    context.lineTo.mockClear();
    line.drawByPercent(context, 1);
    expect(paints).toEqual([low, high, low]);
    if (shape === 'scatter') {
      expect(context.arc).toHaveBeenCalledTimes(3);
    } else {
      expect(context.lineTo).toHaveBeenCalledTimes(6);
    }
  });

  describe('[line-visual-map-null-segment] 数值分段保留空点旁有效数据的分段色', () => {
    let verifyDefect: () => void;

    beforeEach(() => {
      const {
        lines: [line],
      } = renderLines(
        {
          visualMap: {
            dimension: 1,
            pieces: [
              { lte: 5, color: '#0052d9' },
              { gt: 5, color: '#d54941' },
            ],
          },
        },
        [{ data: [2, null, 9, null, 2] }],
      );

      expect(() => line.calculatePointInfoAction()).not.toThrow();
      const observed = line.getPointInfoList()[2].getAdditionalDataByKey('pieceColor');
      verifyDefect = () => {
        expect(observed).toBe('#d54941');
      };
    });

    test('场景准备与正常行为', () => {
      expect(verifyDefect).toThrowError(expect.objectContaining({ name: 'AssertionError' }));
    });

    test.fails('目标缺陷断言', () => {
      verifyDefect();
    });
  });

  test('折线叠柱从堆叠下边界绘制，并兼容像素级细柱与宽柱', () => {
    const { context, lines: [base, overlay] } = renderLines({}, [
      { name: '基线', stack: '总量', data: [2, 3, 4, 5, 6] },
      { name: '增量', stack: '总量', showType: ['bar', 'line'], data: [1, 2, 3, 4, 5] },
    ]);
    const start = base.getPointInfoList()[2].getPoint();
    const end = overlay.getPointInfoList()[2].getPoint();
    const canvas = context as unknown as CanvasRenderingContext2D;
    overlay.barWidth = 2;
    context.moveTo.mockClear();
    context.lineTo.mockClear();
    context.fill.mockClear();
    overlay.drawBarByIndex(canvas, 2);
    expect(context.moveTo.mock.calls).toEqual([[start.x, start.y]]);
    expect(context.lineTo.mock.calls).toEqual([[end.x, end.y]]);
    expect(context.fill).not.toHaveBeenCalled();

    overlay.barWidth = 8;
    context.moveTo.mockClear();
    context.lineTo.mockClear();
    overlay.drawBarByIndex(canvas, 2);
    const vertices = [...context.moveTo.mock.calls, ...context.lineTo.mock.calls];
    expect(vertices).toEqual(expect.arrayContaining([
      [start.x - 4, start.y], [start.x + 4, start.y], [end.x - 4, end.y], [end.x + 4, end.y],
    ]));
    expect(context.fill).toHaveBeenCalledTimes(1);
  });

  test('线选动画随鼠标切换最近系列，并恢复此前淡化的颜色', () => {
    const colors = ['#0052d9', '#d54941'];
    const options = { tooltip: { triggerOn: 'mousemove' as const }, lineSelectedAnimation: true };
    const { chart, lines } = renderLines(options, [
      { name: '一', color: colors[0], data: [3, 3, 3, 3, 3] },
      { name: '二', color: colors[1], data: [8, 8, 8, 8, 8] },
    ]);
    const hover = (line: ChartLine) => {
      const point = line.getPointInfoList()[2].getPoint();
      chart.handleHoverListenerFun({ offsetX: point.x, offsetY: point.y }, undefined);
    };
    hover(lines[1]);
    expect(lines.map(line => line.getColor())).toEqual([hex2Rgba(colors[0]), colors[1]]);
    hover(lines[0]);
    expect(lines.map(line => line.getColor())).toEqual([colors[0], hex2Rgba(colors[1])]);
    chart.leaveCanvas();
  });

  test('点选动画命中后切换鼠标样式，离开折线后恢复系列色', () => {
    const colors = ['#0052d9', '#d54941'];
    const { chart, lines, context } = renderLines({
      tooltip: { triggerOn: 'mousemove' }, pointSelectedAnimation: true,
    }, [
      { name: '一', color: colors[0], data: [3, 3, 3, 3, 3] },
      { name: '二', color: colors[1], data: [8, 8, 8, 8, 8] },
    ]);
    Object.assign(context, { isPointInStroke: vi.fn(() => false) });
    const { x, y } = lines[0].getPointInfoList()[2].getPoint();
    chart.handleHoverListenerFun({ offsetX: x, offsetY: y }, undefined);
    expect(chart.parentDom.style.cursor).toBe('pointer');
    expect(lines.map(line => line.getColor())).toEqual([colors[0], hex2Rgba(colors[1])]);

    chart.handleHoverListenerFun({ offsetX: x, offsetY: y + 20 }, undefined);
    expect(chart.parentDom.style.cursor).toBe('crosshair');
    expect(lines.map(line => line.getColor())).toEqual(colors);
    chart.leaveCanvas();
  });

  test('动画中段绘制可见折线前缀，到达终点时绘制全量数据', () => {
    const { context, lines: [line] } = renderLines();
    vi.useFakeTimers();
    try {
      line.setAnimation(true);
      const animation = line.buildAnimation();
      animation.resetTime();
      vi.advanceTimersByTime(100);
      animation.handle();
      expect(line.drawPercent).toBe(0.5);

      const lastPoint = line.getPointInfoList().at(-1).getPoint();
      context.lineTo.mockClear();
      line.drawByPercent(context, line.drawPercent);
      expect(context.lineTo.mock.calls.length).toBeGreaterThan(0);
      expect(context.lineTo).not.toHaveBeenCalledWith(lastPoint.x, lastPoint.y);

      vi.advanceTimersByTime(100);
      animation.handle();
      expect(line.drawPercent).toBe(1);
      context.lineTo.mockClear();
      line.drawByPercent(context, line.drawPercent);
      expect(context.lineTo).toHaveBeenLastCalledWith(lastPoint.x, lastPoint.y);
    } finally {
      vi.useRealTimers();
    }
  });

  test('标签使用格式化结果，悬停和移出只切换命中标签的背景色', () => {
    const { context, lines: [line] } = renderLines({}, [{ data: [null, null, 7, null, null] }]);
    const formatter = vi.fn((point: PointInfo) => `值 ${point.getYValue()}`);
    line.setSerieLabel({
      show: true, position: 'bottom', interval: 0, formatter, color: '#123456',
      backgroundColor: '#eeeeee', hoverBackgroundColor: '#bbbbbb', borderRadius: 2, padding: 4,
    });
    const metrics = mockChartTextHeight();
    try {
      const labels = line.getTopLayerLocalElement() as ReturnType<ChartLine['getTopLayerLocalElement']>
        & { isInHover(point: { x: number; y: number }): boolean };
      const { x, y, width, height } = labels.getRect();
      const paint = Object.assign(context, { fillStyle: '' });
      const fills: string[] = [];
      context.fill.mockImplementation(() => { fills.push(paint.fillStyle); });
      expect(formatter).toHaveBeenCalledWith(line.getPointInfoList()[2]);
      labels.draw(context);
      expect(fills).toContain('#eeeeee');

      expect(labels.isInHover({ x: x + width / 2, y: y + height / 2 })).toBe(true);
      fills.length = 0;
      labels.draw(context);
      expect(fills).toContain('#bbbbbb');

      expect(labels.isInHover({ x: -1, y: -1 })).toBe(false);
      fills.length = 0;
      labels.draw(context);
      expect(fills).toContain('#eeeeee');
    } finally {
      metrics.mockRestore();
    }
  });

  describe('[line-series-zero-mark-line] 系列零值标线在零刻度绘制', () => {
    let verifyDefect: () => void;

    beforeEach(() => {
      const {
        context,
        lines: [line],
      } = renderLines({}, [
        {
          data: [18, 3, 0, 5, -4],
          markLine: { data: [{ yAxis: 0 }], lineStyle: markStyle },
        },
      ]);
      const y = line.getPointInfoList()[2].getPoint().y;
      const observed = recordSeriesMarkLine(line, context);
      verifyDefect = () => {
        expect(observed).toEqual([[expect.any(Number), y, expect.any(Number), y]]);
      };
    });

    test('场景准备与正常行为', () => {
      expect(verifyDefect).toThrowError(expect.objectContaining({ name: 'AssertionError' }));
    });

    test.fails('目标缺陷断言', () => {
      verifyDefect();
    });
  });

  describe('[line-series-horizontal-mark-line-formatter] 水平标线可以格式化标签', () => {
    let verifyDefect: () => void;
    let verifyNormal: () => void;

    beforeEach(() => {
      const {
        context,
        lines: [line],
      } = renderLines({}, [
        {
          markLine: { data: [{ yAxis: 5 }], lineStyle: markStyle, label: { formatter: () => '目标' } },
        },
      ]);
      let failure: unknown;
      try {
        recordSeriesMarkLine(line, context);
      } catch (error) {
        failure = error;
      }
      verifyNormal = () => {
        expect(failure).toBeInstanceOf(TypeError);
        expect(failure).toHaveProperty('message', "Cannot read properties of undefined (reading 'xValue')");
      };
      verifyDefect = () => {
        expect(failure).toBeUndefined();
        expect(context.fillText).toHaveBeenCalledWith('目标', expect.any(Number), expect.any(Number));
      };
    });

    test('场景准备与正常行为', () => {
      verifyNormal();
    });

    test.fails('目标缺陷断言', () => {
      verifyDefect();
    });
  });

  describe('[line-series-category-mark-line-duplicate] 类目标线只绘制一次及一组端点', () => {
    let verifyDefect: () => void;

    beforeEach(() => {
      const {
        context,
        lines: [line],
      } = renderLines({}, [
        {
          markLine: {
            data: [{ xAxis: 'C' }],
            lineStyle: markStyle,
            symbol: 'circle',
            label: { formatter: () => '发布' },
          },
        },
      ]);
      const x = line.getPointInfoList()[2].getPoint().x;
      const observed = recordSeriesMarkLine(line, context);
      verifyDefect = () => {
        expect(observed).toEqual([[x, expect.any(Number), x, expect.any(Number)]]);
        expect(context.arc).toHaveBeenCalledTimes(2);
        expect(context.fillText).toHaveBeenCalledTimes(1);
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

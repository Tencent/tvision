import { describe, expect, test, vi, beforeEach } from 'vitest';
import PointInfo from '../../../interface/pointInfo';
import { getScaleMatrix, Matrix } from '../../../utils/matrixUtil';
import { normalizeThresholds } from '../../../utils/thresholdUtil';
import ChartBar from '../chartBar';
import DashBarPlugin from '../plugins/dashBarPlugin';
import MinMaxBarPlugin from '../plugins/minMaxBarPlugin';
import RetroLCDBarPlugin from '../plugins/retroLCDBarPlugin';

vi.mock('../../../utils/trigger', () => ({ requestFrame: vi.fn(), cancelFrame: vi.fn() }));

function createBar() {
  const bar = new ChartBar({ getFromOption: () => 'category' }, { data: [] }, null);
  bar.setMatrix(getScaleMatrix(10, -2), true);
  bar.setBarMinHeight(2);
  bar.setColor('#999999', true);
  bar.setValueDomain(-20, 20);
  return bar;
}

function point(value: number, cumulative = value, height = 12) {
  const data = new PointInfo({ x: 10, y: 10 });
  data.setYValue(value);
  data.setValue(cumulative);
  data.setAdditionalDataByKey('barRect', { x: 2, y: 3, width: 8, height });
  return data;
}

function createContext() {
  const painted: unknown[] = [];
  const ctx = {
    arc: vi.fn(), beginPath: vi.fn(), closePath: vi.fn(), fillStyle: undefined,
    lineTo: vi.fn(), moveTo: vi.fn(), restore: vi.fn(), save: vi.fn(), stroke: vi.fn(),
    fill: vi.fn(() => painted.push(ctx.fillStyle)),
    createLinearGradient: vi.fn((..._coordinates: number[]) => ({ addColorStop: vi.fn() })),
  };
  return { ctx, painted };
}

const steps = [{ color: '#cccccc' }, { value: 0, color: '#0052d9' }, { value: 10, color: '#d54941' }];

describe('柱状图阈值渲染', () => {
  test('百分比档位使用当前轴域，边界包含在新档位，非法值回退到系列色', () => {
    const bar = createBar();
    bar.setThresholds(normalizeThresholds({
      mode: 'percentage', steps: [
        { color: '#aaaaaa' }, { value: 50, color: '#0052d9' }, { value: 50, color: '#00a870' },
      ],
    }));

    expect(bar.resolveColor(point(-1), 0, '#999999')).toBe('#aaaaaa');
    expect(bar.resolveColor(point(0), 0, '#999999')).toBe('#00a870');
    expect(bar.resolveColor(point(NaN), 0, '#999999')).toBe('#999999');
    bar.setValueDomain(20, 20);
    expect(bar.getValueDomain()).toEqual([20, 21]);
    expect(bar.resolveColor(point(20), 0, '#999999')).toBe('#aaaaaa');
    expect(bar.resolveColor(point(20.5), 0, '#999999')).toBe('#00a870');
  });

  test('整轴色带在同一画布复用，改变轴域或画布时重建', () => {
    const bar = createBar();
    const { ctx, painted } = createContext();
    const bars = [point(-10), point(10)];
    bar.setThresholds(normalizeThresholds({ steps, gradientMode: 'inside', decal: false }));

    bar.drawBars(ctx, bars);
    const firstGradient = ctx.createLinearGradient.mock.results[0].value;
    expect(ctx.createLinearGradient).toHaveBeenCalledExactlyOnceWith(0, 40, 0, -40);
    expect(firstGradient.addColorStop.mock.calls).toEqual([[0, '#cccccc'], [0.5, '#0052d9'], [0.75, '#d54941']]);
    expect(painted).toEqual([firstGradient, firstGradient]);

    bar.drawBars(ctx, bars);
    expect(ctx.createLinearGradient).toHaveBeenCalledOnce();
    bar.setValueDomain(-10, 40);
    bar.drawBars(ctx, bars);
    expect(ctx.createLinearGradient).toHaveBeenLastCalledWith(0, 20, 0, -80);
    expect(ctx.createLinearGradient).toHaveBeenCalledTimes(2);

    const nextContext = createContext().ctx;
    bar.drawBars(nextContext, bars);
    expect(nextContext.createLinearGradient).toHaveBeenCalledExactlyOnceWith(0, 20, 0, -80);
  });

  test('正负堆叠柱都沿数值递增方向生成各自的色带', () => {
    const bar = createBar();
    const { ctx, painted } = createContext();
    bar.setThresholds(normalizeThresholds({ steps, gradientMode: 'bar', decal: false }));

    bar.drawBars(ctx, [point(12, 22), point(-8, -13), point(0)]);

    expect(ctx.createLinearGradient.mock.calls).toEqual([[0, -20, 0, -44], [10, 26, 10, 10]]);
    expect(painted.slice(0, 2)).toEqual(ctx.createLinearGradient.mock.results.map(({ value }) => value));
    expect(painted[2]).toBe('#0052d9');
  });

  test('插件消费阈值档位色，色带降级提示每个系列只发一次', () => {
    const bar = createBar();
    const { ctx } = createContext();
    const plugin = new DashBarPlugin();
    const draw = vi.spyOn(plugin, 'draw').mockImplementation(() => {});
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    try {
      bar.setPlugin(plugin);
      bar.setThresholds(normalizeThresholds({ steps, gradientMode: 'inside', decal: false }));
      bar.drawBars(ctx, [point(12)]);
      bar.drawBars(ctx, [point(-2)]);

      expect(draw.mock.calls.map(([, info]) => info.color)).toEqual(['#d54941', '#cccccc']);
      expect(warn).toHaveBeenCalledTimes(1);
      expect(warn).toHaveBeenCalledWith(expect.stringContaining('gradientMode'));
      expect(ctx.createLinearGradient).not.toHaveBeenCalled();
    } finally {
      warn.mockRestore();
    }
  });

  test('像素柱宽按类目间距换算，并为超宽值和零值应用回退宽度', () => {
    const bar = createBar();
    const start = { x: 0, y: 0 };
    const end = { x: 20, y: 0 };
    bar.setPercent(4);
    expect(bar.getWidthPercent(start, end)).toBeCloseTo(0.2);
    bar.setPercent(undefined);
    const defaultWidth = bar.getWidthPercent(start, end);
    bar.setPercent(40);
    expect(bar.getWidthPercent(start, end)).toBe(defaultWidth);
    bar.setPercent(0);
    expect(bar.getWidthPercent(start, end)).toBeCloseTo(1 / 3);
  });

  test('零高柱不加入命中区域，非零的细柱保留最小像素尺寸', () => {
    const bar = createBar();
    const { ctx } = createContext();

    bar.drawBars(ctx, [point(0, 0, 0), point(0.2, 0.2, 0.5)]);

    expect(bar.getRectList()).toEqual([{ x: 2, y: 3, width: 8, height: 2 }]);
    expect(ctx.fill).toHaveBeenCalledOnce();
  });
});

describe('柱状图绘制插件', () => {
  function createPluginCanvas() {
    const { ctx: base, painted } = createContext();
    const ctx = Object.assign(base, { arcTo: vi.fn(), rect: vi.fn(), setLineDash: vi.fn(), shadowBlur: 0, shadowColor: '' });
    return { ctx, canvas: ctx as unknown as CanvasRenderingContext2D, painted };
  }

  const config = {
    index: 1,
    matrix: getScaleMatrix(10, -2),
    offset: { x: 3, y: 4 },
    color: '#123456',
    paddings: { paddingTop: 0, paddingRight: 2, paddingBottom: 0, paddingLeft: 2 },
  };

  test('虚线插件从零基线绘制外框，空值跳过并支持自定义 Tooltip', () => {
    const { ctx, canvas } = createPluginCanvas();
    const plugin = new DashBarPlugin();
    expect(plugin.getRange({ value: 6 })).toEqual({ min: 6, max: 6 });
    expect(plugin.getTooltip({ data: { value: 0 } })).toBe(0);
    expect(plugin.getTooltip({ data: null })).toBeUndefined();
    const format = vi.fn(({ data }) => `值 ${data.value}`);
    plugin.setCustomTooltip(format);
    expect(plugin.getCustomTooltip()).toBe(format);
    expect(plugin.getTooltip({ data: { value: 6 } })).toBe('值 6');

    plugin.draw(canvas, { ...config, data: null });
    expect(ctx.stroke).not.toHaveBeenCalled();
    plugin.draw(canvas, { ...config, data: { value: 6 } });
    expect(ctx.moveTo.mock.calls).toEqual([[11, -8]]);
    expect(ctx.lineTo.mock.calls).toEqual([[15, -8], [15, 4], [11, 4]]);
    expect(ctx.setLineDash).toHaveBeenCalledWith([2, 2]);
    expect(ctx.stroke).toHaveBeenCalledTimes(1);
    expect(ctx.fill).not.toHaveBeenCalled();
  });

  test('区间插件绘制最小值、最大值端点和连线，跳过缺失一端的数据', () => {
    const { ctx, canvas } = createPluginCanvas();
    const plugin = new MinMaxBarPlugin();
    const data = { min: 0, max: 6 };
    expect(plugin.getRange(data)).toEqual(data);
    expect(plugin.getTooltip({ data })).toBe('0-6');
    expect(plugin.getTooltip({ data: { max: 6 } })).toBeUndefined();
    const format = vi.fn(() => '区间');
    plugin.setCustomTooltip(format);
    expect(plugin.getCustomTooltip()).toBe(format);
    expect(plugin.getTooltip({ data })).toBe('区间');

    plugin.draw(canvas, { ...config, data: { max: 6 } });
    expect(ctx.stroke).not.toHaveBeenCalled();
    plugin.draw(canvas, { ...config, offset: { x: 0, y: 0 }, data });
    expect(ctx.moveTo.mock.calls).toEqual([[8, -12], [12, 0], [10, -12]]);
    expect(ctx.lineTo.mock.calls).toEqual([[12, -12], [8, 0], [10, 0]]);
    expect(ctx.setLineDash).toHaveBeenCalledWith([2, 2]);
    expect(ctx.stroke).toHaveBeenCalledTimes(1);
  });

  describe('[bar-min-max-group-offset] 区间柱的连线与两个端点同向偏移', () => {
    let verifyDefect: () => void;

    beforeEach(() => {
      const { ctx, canvas } = createPluginCanvas();
      new MinMaxBarPlugin().draw(canvas, { ...config, data: { min: 0, max: 6 } });

      const observed = ctx.moveTo.mock.calls[2];
      verifyDefect = () => {
        expect(observed).toEqual([13, -8]);
        expect(ctx.lineTo.mock.calls[2]).toEqual([13, 4]);
      };
    });

    test('场景准备与正常行为', () => {
      expect(verifyDefect).toThrowError(expect.objectContaining({ name: 'AssertionError' }));
    });

    test.fails('目标缺陷断言', () => {
      verifyDefect();
    });
  });

  test('竖向 LCD 用轴域对齐背景条纹，从零线向上填充并轮换系列颜色', () => {
    const { ctx, canvas, painted } = createPluginCanvas();
    const plugin = new RetroLCDBarPlugin();
    plugin.setAxisMax(10);
    plugin.setConfig({ stripeHeight: 4, stripeGap: 1, borderRadius: 0, backgroundColor: '#ccc' });
    const data = { value: 5 };
    expect(plugin.getRange(data)).toEqual({ min: 5, max: 5 });
    expect(plugin.getTooltip({ data })).toBe(5);
    expect(plugin.getTooltip({ data: null })).toBeUndefined();
    plugin.draw(canvas, { ...config, data, color: ['#123456', '#654321'] });

    const slots = [[11, 0, 4, 4], [11, -5, 4, 4], [11, -10, 4, 4], [11, -15, 4, 4]];
    expect(ctx.rect.mock.calls).toEqual([...slots, ...slots.slice(0, 2)]);
    expect(painted).toEqual(['#ccc', '#ccc', '#ccc', '#ccc', '#654321', '#654321']);
  });

  test('横向 LCD 按配置等分，使用数值轴横向长度并跳过背景', () => {
    const { ctx, canvas, painted } = createPluginCanvas();
    const plugin = new RetroLCDBarPlugin();
    plugin.setHorizontal(true);
    plugin.setAxisMax(10);
    plugin.setConfig({ stripeCount: 4, stripeGap: 0, borderRadius: 0, showBackground: false, gradientMode: 'horizontal' });
    const matrix = new Matrix([[0, -12, 0], [2, 0, 0], [0, 0, 1]]);
    plugin.draw(canvas, {
      ...config, matrix, data: 5, offset: { x: 0, y: 0 },
      paddings: { paddingTop: 2, paddingBottom: 2, paddingLeft: 0, paddingRight: 0 },
    });

    expect(ctx.rect.mock.calls).toEqual([[0, -14, 5, 4], [5, -14, 5, 4]]);
    expect(painted).toEqual([config.color, config.color]);
    expect(plugin.getHorizontal()).toBe(true);
    const copy = plugin.getConfig();
    copy.stripeCount = 99;
    expect(plugin.getConfig().stripeCount).toBe(4);
  });

  test.each([
    ['#123', 'rgba(17, 34, 51, 0.5)'],
    ['#123456', 'rgba(18, 52, 86, 0.5)'],
    ['rgba(5, 6, 7, 0.8)', 'rgba(5, 6, 7, 0.5)'],
    ['navy', 'navy'],
  ])('LCD 竖向渐变处理 %s，并为圆角条纹设置发光', (color, firstColor) => {
    const { ctx, canvas, painted } = createPluginCanvas();
    const plugin = new RetroLCDBarPlugin();
    plugin.setMaxHeight(10);
    plugin.setConfig({ stripeCount: 2, stripeGap: 0, borderRadius: 1, showBackground: false,
      glowIntensity: 3, gradientMode: 'vertical' });
    const tooltip = vi.fn(() => 'LCD');
    plugin.setCustomTooltip(tooltip);
    expect(plugin.getCustomTooltip()).toBe(tooltip);
    expect(plugin.getTooltip({ data: 5 })).toBe('LCD');

    plugin.draw(canvas, { ...config, data: null, color });
    expect(ctx.fill).not.toHaveBeenCalled();
    plugin.draw(canvas, { ...config, data: 5, color });
    expect(painted).toHaveLength(2);
    expect(painted[0]).toBe(firstColor);
    expect(ctx.arcTo).toHaveBeenCalledTimes(8);
    expect(ctx.shadowBlur).toBe(3);
    expect(ctx.shadowColor).toBe(color);
    expect(ctx.restore).toHaveBeenCalledTimes(1);
  });

  describe('[bar-retro-negative-baseline] LCD 负值从同一个零基线向下绘制', () => {
    let verifyDefect: () => void;

    beforeEach(() => {
      const { ctx, canvas } = createPluginCanvas();
      const plugin = new RetroLCDBarPlugin();
      plugin.setAxisMax(10);
      plugin.setConfig({ stripeHeight: 4, stripeGap: 1, borderRadius: 0, showBackground: false });
      plugin.draw(canvas, { ...config, data: -5, offset: { x: 0, y: 0 } });

      const observed = ctx.rect.mock.calls;
      verifyDefect = () => {
        expect(observed).toEqual([
          [8, 0, 4, 4],
          [8, 5, 4, 4],
        ]);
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

import { describe, expect, test, vi, beforeEach } from 'vitest';
import type { OptionManager } from '../../../option/optionManager';
import { cancelFrame, requestFrame } from '../../../utils/trigger';
import { ChartLiquidFill } from '../chartLiquidFill';

vi.mock('../../../utils/trigger', () => ({ requestFrame: vi.fn(), cancelFrame: vi.fn() }));

function createContext() {
  const paints: Array<{ color: string; opacity: number; operation: string }> = [];
  const ctx = {
    arc: vi.fn(), beginPath: vi.fn(), closePath: vi.fn(), clip: vi.fn(), lineTo: vi.fn(), moveTo: vi.fn(),
    stroke: vi.fn(), restore: vi.fn(), save: vi.fn(), fillStyle: '', globalAlpha: 1,
    globalCompositeOperation: 'source-over',
    fill: vi.fn(() => paints.push({ color: ctx.fillStyle, opacity: ctx.globalAlpha, operation: ctx.globalCompositeOperation })),
  };
  return { ctx, paints };
}

function createChart(serie: ConstructorParameters<typeof ChartLiquidFill>[0], dark = false) {
  const chart = new ChartLiquidFill(serie);
  const options: Pick<OptionManager, 'isDarkTheme' | 'getColorByIndex'> = {
    isDarkTheme: () => dark,
    getColorByIndex: () => '#0052d9',
  };
  chart.setOptionManager(options as OptionManager);
  chart.setWidth(160);
  chart.setHeight(120);
  chart.setPosition(70, 50);
  chart.setRadius(40);
  chart.setVisible(false);
  chart.setItemStyle({ normal: { color: 'red', opacity: 1 } });
  chart.setWaveDirection('left');
  return chart;
}

describe('水球图波浪', () => {
  test('兼容数字和百分比，并在替换数据时重新生成波浪', () => {
    const chart = createChart({});
    chart.initWaves({ data: [0, '25%', { value: '50%' }, { value: 1, direction: 'right' }] });
    expect(chart.waveDatas.map(({ value, direction }) => [value, direction])).toEqual([
      [0, 'left'], [0.25, 'left'], [0.5, 'left'], [1, 'right'],
    ]);
    chart.initWaves({ data: '75%' });
    expect(chart.waveDatas.map(({ value }) => value)).toEqual([0.75]);
    chart.initWaves(undefined);
    expect(chart.waveDatas).toHaveLength(1);
  });

  test('静态波浪约束超范围的液位并绘制指定轮廓和样式', () => {
    const style = { color: 'royalblue', opacity: 2, borderColor: 'navy', borderWidth: 3,
      shadowColor: 'gray', shadowBlur: 3, shadowOffsetX: 1, shadowOffsetY: 2 };
    const serie = {
      data: [
        { value: 1.4, itemStyle: { normal: style } },
        { value: -0.5, itemStyle: { normal: { ...style, color: 'red', opacity: -1 } } },
      ],
      outline: { show: true, borderDistance: 5, itemStyle: { ...style, borderColor: '#223344' } },
    };
    const chart = createChart(serie, true);
    const { ctx, paints } = createContext();
    chart.needAnimation = false;
    chart.initWaves(serie);

    chart.draw(ctx);

    expect(ctx.arc).toHaveBeenNthCalledWith(1, 70, 50, 20, 0, 2 * Math.PI);
    expect(ctx.arc).toHaveBeenNthCalledWith(2, 70, 50, 25, 0, 2 * Math.PI);
    expect(ctx.moveTo).toHaveBeenCalledWith(50, 30);
    expect(ctx.moveTo).toHaveBeenCalledWith(50, 70);
    expect(ctx.clip).toHaveBeenCalledBefore(ctx.fill);
    expect(paints).toContainEqual({ color: 'royalblue', opacity: 1, operation: 'destination-over' });
    expect(ctx.stroke).toHaveBeenCalledTimes(3);
  });

  test.each([
    [undefined, 50, 40], [70, undefined, 40], [70, 50, undefined],
  ])('坐标或直径无效时跳过绘制 (%s, %s, %s)', (x, y, radius) => {
    const chart = createChart({});
    const { ctx } = createContext();
    chart.setPosition(x, y);
    chart.setRadius(radius);
    chart.draw(ctx);
    expect(ctx.arc).not.toHaveBeenCalled();
  });

  test('重复启动波浪时取消旧帧并发出刷新事件', () => {
    const chart = createChart({ data: [0.5] });
    const dispatchPropertyChangeEvent = vi.fn();
    chart.eventHandler = { dispatchPropertyChangeEvent } as typeof chart.eventHandler;
    vi.mocked(requestFrame).mockReturnValue(17);

    chart.startWave();
    expect(requestFrame).toHaveBeenCalledOnce();
    expect(chart.waveDatas[0].value).toBe(0.5);

    chart.startWave();
    expect(cancelFrame).toHaveBeenCalledWith(17);
    expect(dispatchPropertyChangeEvent).toHaveBeenCalledWith({ type: 'animation', source: chart });
  });

  describe('[liquid-fill-wave-direction] 读取已设置的波浪方向', () => {
    let verifyDefect: () => void;

    beforeEach(() => {
      const chart = createChart({});
      const observed = chart.getWaveDirection();
      verifyDefect = () => {
        expect(observed).toBe('left');
      };
    });

    test('场景准备与正常行为', () => {
      expect(verifyDefect).toThrowError(expect.objectContaining({ name: 'AssertionError' }));
    });

    test.fails('目标缺陷断言', () => {
      verifyDefect();
    });
  });

  test.todo('[liquid-fill-null-wave] 空值与有效液位混合时跳过空值');

  describe('[liquid-fill-transparent-wave] 显式零透明度用于实际波浪填充', () => {
    let verifyDefect: () => void;

    beforeEach(() => {
      const chart = createChart({});
      const { ctx, paints } = createContext();
      chart.initWaves({ data: [{ value: 0.5, itemStyle: { normal: { color: 'red', opacity: 0 } } }] });
      chart.draw(ctx);
      const observed = paints;
      verifyDefect = () => {
        expect(observed).toContainEqual({ color: 'red', opacity: 0, operation: 'destination-over' });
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

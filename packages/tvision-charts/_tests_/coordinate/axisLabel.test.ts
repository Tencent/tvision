// @vitest-environment jsdom
import { afterAll, beforeAll, describe, expect, test, vi } from 'vitest';
import AbstractAxis from '@tvision-charts/src/coordinate/AbstractAxis';
import VerticalValueAxis from '@tvision-charts/src/coordinate/verticalValueAxis';

describe('数值轴刻度文本', () => {
  beforeAll(() => {
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(() => ({
      measureText: (text: string) => ({ width: text.length * 8 }),
    }) as any);
    vi.spyOn(window, 'getComputedStyle').mockImplementation(() => ({ height: '12px' }) as any);
  });

  afterAll(() => {
    vi.restoreAllMocks();
  });

  test('最小值已存在时不会重复插入同名刻度文本', () => {
    const result = AbstractAxis.calculateValueAxisData({
      minVal: 0,
      maxVal: 167462,
      splitNumber: undefined,
      maxCount: 5,
      axisLength: 400,
      isHorizontal: false,
      formatter: (value) => `${value}万`,
      font: '12px sans-serif',
      angle: 0,
      userMinParam: undefined,
      userMaxParam: undefined,
      highPercent: 1,
      lowPercent: 0,
      isScale: false,
      interval: undefined,
      minInterval: undefined,
    } as any);

    expect(result.labels.filter((label) => label === '0万')).toHaveLength(1);
    expect(new Set(result.labels).size).toBe(result.labels.length);
  });

  test('Y 轴刻度文本与轴线的间距遵循 axisLabel.margin', () => {
    const axis = new VerticalValueAxis();
    axis.setAxisParam({ type: 'value', axisLabel: { margin: 12 } });
    axis.setStart({ x: 100, y: 300 });
    axis.setOrigin({ x: 100, y: 300 });
    axis.setCenter({ x: 200, y: 150 });
    axis.setAxisLength(300);
    axis.setCanvasRect({ x: 0, y: 0, width: 400, height: 400 });
    axis.setValueRange({ min: 0, max: 100 } as any);
    axis.calculate();

    const [label] = axis.getLabelRenders();
    const rect = label.getRect();
    expect(100 - (rect.x + rect.width)).toBeCloseTo(12, 5);
  });
});

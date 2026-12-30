import { describe, expect, test, vi } from 'vitest';
import { LegendItem } from '@tvision-charts/src/component/legend/legendItem';

describe('LegendItem', () => {
  test('矩形包含布局尺寸，零坐标可用于命中区域', () => {
    const item = new LegendItem();
    item.getSize = vi.fn(() => ({ width: 50, height: 16 }));
    item.setPosition(0, 5);

    expect(item.getRect()).toEqual({ x: 0, y: 5, width: 50, height: 16 });
  });

  test('缺少布局位置时不返回一个可用的命中矩形', () => {
    const item = new LegendItem();
    item.getSize = () => ({ width: 50, height: 16 });

    expect(() => item.getRect()).toThrow();
  });
});

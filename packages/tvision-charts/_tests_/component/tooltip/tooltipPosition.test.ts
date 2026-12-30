import { describe, expect, test } from 'vitest';
import {
  calcArrowOffset,
  clampTooltipLeft,
  extractColorFromBorder,
  getViewportBounds,
  resolveArrowConfig,
} from '@tvision-charts/src/component/tooltip/tooltipPosition';

describe('Tooltip 水平定位', () => {
  test.each([
    [-20, 40, 108],
    [150, 40, 150],
    [210, 40, 192],
    [150, 160, 108],
  ])('视口从 100 到 240，理想位置 %s、宽度 %s 时返回 %s', (idealLeft, width, expected) => {
    expect(clampTooltipLeft({ idealLeft, width, viewportLeft: 100, viewportRight: 240, margin: 8 })).toBe(expected);
  });

  test.each([
    [95, 60, 12],
    [125, 60, 25],
    [160, 60, 48],
    [90, 20, 10],
  ])('锚点 %s、浮层宽度 %s 时箭头偏移为 %s', (anchorPageX, width, expected) => {
    expect(calcArrowOffset({ anchorPageX, finalLeft: 100, width, arrowHalf: 6, edgePadding: 6 })).toBe(expected);
  });

  test('Node 环境下可安全读取默认视口', () => {
    expect(getViewportBounds()).toEqual({ left: 0, right: 0 });
  });
});

describe('Tooltip 箭头配置', () => {
  test.each([
    [undefined, { show: false, size: 8 }],
    [{ enterable: true, sortable: false }, { show: false, size: 8 }],
    [{ enterable: true, sortable: true }, { show: true, size: 8 }],
    [{ enterable: true, sortable: true, arrow: false }, { show: false, size: 8 }],
    [{ arrow: true }, { show: true, size: 8 }],
    [{ arrow: { size: 5, color: '#123456' } }, { show: true, size: 5, color: '#123456' }],
    [{ arrow: { size: 'large' } }, { show: true, size: 8 }],
  ])('解析 %j', (input, expected) => {
    expect(resolveArrowConfig(input)).toEqual(expected);
  });

  test.each([
    ['1px solid #252F3D', '#252F3D'],
    ['solid 1px rgba(10, 20, 30, 0.5)', 'rgba(10, 20, 30, 0.5)'],
    ['1px solid currentColor', undefined],
    [undefined, undefined],
  ])('从边框 %s 提取受支持的颜色', (input, expected) => {
    expect(extractColorFromBorder(input)).toBe(expected);
  });
});

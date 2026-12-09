import { describe, expect, test, beforeEach } from 'vitest';
import { Color, interpolate, RGB } from '../interpolate';

describe('异形词云色阶插值', () => {
  test.each([
    ['red', '#00f', 'rgb(128,0,128)'],
    ['#00000000', '#6496c880', `rgba(50,75,100,${64 / 255})`],
    ['transparent', 'white', 'rgba(255,255,255,0.5)'],
  ])('在 %s 和 %s 之间插值颜色和透明度', (first, last, middle) => {
    const color = interpolate(first, last);
    expect(color(0)).toBe(Color.parseColorString(first).formatRgb());
    expect(color(0.5)).toBe(middle);
    expect(color(1)).toBe(Color.parseColorString(last).formatRgb());
  });

  test.each([
    [0, '#ff0000'], [60, '#ffff00'], [120, '#00ff00'],
    [180, '#00ffff'], [240, '#0000ff'], [300, '#ff00ff'],
  ])('HSL 色相 %s 转到 RGB 后能还原', (hue, hex) => {
    const color = new Color('#000').setHsl(hue, 1, 0.5);
    expect(color.toHex()).toBe(hex);
    expect(color.toHsl()).toBe(`hsl(${hue},100%,50%)`);
  });

  test('灰度颜色的色相和饱和度为零，透明度可通过十六进制往返', () => {
    expect(new Color('#80808080').toHsl()).toBe(`hsla(0,0%,50.2%,${128 / 255})`);
    expect(new Color('#80808080').clone().toHex()).toBe('#80808080');
  });

  test('直接使用 RGB 和 Color 对象得出等值颜色，并保留输入', () => {
    const start = new Color('#14283c');
    const stop = new Color('#788ca0').setOpacity(0.5);
    expect(interpolate(start, stop)(0.25)).toEqual(new RGB(45, 65, 85, 0.875));
    expect(interpolate(start.color, stop.color)(0.25)).toEqual(new RGB(45, 65, 85, 0.875));
    expect([start.toHex(), stop.toHex()]).toEqual(['#14283c', '#788ca080']);
  });

  test('数值和日期按比例插值，布尔值及空值保持为目标值', () => {
    expect(interpolate(10, 30)(0.25)).toBe(15);
    expect(interpolate('10', '30')(0.25)).toBe(15);
    expect(interpolate(new Date(1000), new Date(3000))(0.25)).toEqual(new Date(1500));
    expect(interpolate(false, true)(0.25)).toBe(true);
    expect(interpolate(10, null)(0.25)).toBeNull();
    expect(Color.parseColorString('not-a-color')).toBeNull();
  });

  describe('[wordcloud-shape-css-color-interpolation] RGB 和 HSL 颜色端点生成有效的中间色', () => {
    let verifyDefect: () => void;

    beforeEach(() => {
      const observed = [
        interpolate('#00000000', 'rgba(100,150,200,0.5)')(0.5),
        interpolate('hsl(120,100%,50%)', 'hsla(240,100%,50%,0.5)')(0.5),
      ];
      verifyDefect = () => {
        expect(observed).toEqual(['rgba(50,75,100,0.25)', 'rgba(0,128,128,0.75)']);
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

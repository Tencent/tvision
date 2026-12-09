import { describe, expect, test, beforeEach } from 'vitest';
import {
  convertHexToRgb,
  getColorByIndex,
  getRandomColorByMajor,
  getW3RelativeLuminance,
  sRGBDecode,
} from '../colorUtil';

describe('颜色工具', () => {
  test.each([
    ['#15c213', [21, 194, 19]],
    ['#AbC', [170, 187, 204]],
    ['#abcd', [170, 187, 204]],
    ['#aabbccdd', [170, 187, 204]],
    ['#1111111111', [0, 0, 0]],
  ])('将 %s 转为供亮度计算使用的 RGB', (hex, expected) => {
    expect(convertHexToRgb(hex)).toEqual(expected);
  });

  test('亮度区分纯黑、纯白和线性灰色', () => {
    expect(getW3RelativeLuminance([0, 0, 0])).toBe(0);
    expect(getW3RelativeLuminance([255, 255, 255])).toBeCloseTo(1);
    expect(getW3RelativeLuminance([128, 128, 128], false)).toBeCloseTo(128 / 255);
    expect(sRGBDecode([0, 128, 255])[1]).toBeCloseTo(55.044, 2);
  });

  test('调色板序列和同色系颜色在有效范围内循环', () => {
    const majorColor = getColorByIndex(0);
    expect(getColorByIndex(8)).toBe(majorColor);
    expect(getRandomColorByMajor(12, majorColor)).toBe(getRandomColorByMajor(1, majorColor));
    expect(getRandomColorByMajor(0, '')).toBe(majorColor);
  });

  describe('[treemap-palette-cycle] 同色系索引达到色板长度时回到首色', () => {
    let verifyDefect: () => void;

    beforeEach(() => {
      const majorColor = getColorByIndex(0);
      const observed = getRandomColorByMajor(11, majorColor);
      verifyDefect = () => {
        expect(observed).toBe(majorColor);
      };
    });

    test('场景准备与正常行为', () => {
      expect(verifyDefect).toThrowError(expect.objectContaining({ name: 'AssertionError' }));
    });

    test.fails('目标缺陷断言', () => {
      verifyDefect();
    });
  });

  describe('[hex-mixed-length] 拒绝七位十六进制 RGB 输入', () => {
    let verifyDefect: () => void;

    beforeEach(() => {
      const observed = convertHexToRgb('#1234567');
      verifyDefect = () => {
        expect(observed).toEqual([0, 0, 0]);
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

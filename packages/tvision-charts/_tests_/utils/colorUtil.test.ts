import { describe, expect, test } from 'vitest';
/**
 * packages/tvision-charts/src/utils 工具类单测
 */

import { convertHexToRgb } from "@tvision-charts/src/utils/colorUtil";

describe("colorUtil 测试", () => {
  test("测试 HEX 转 RGB", () => {
    expect(convertHexToRgb("#15c213")).toStrictEqual([21, 194, 19]);
  });

  test("无效 HEX 返回 [0,0,0]", () => {
    expect(convertHexToRgb("#1111111111")).toStrictEqual([0, 0, 0]);
  });
});


import { describe, expect, test } from 'vitest';
/**
 * packages/tvision-charts/src/utils 工具类单测
 */

import { convertHexToRgb, getColorByRankInMajor, getContrastTextColor } from "@tvision-charts/src/utils/colorUtil";
import {
  BLUE_1, BLUE_2, BLUE_3, BLUE_4, BLUE_5, BLUE_6, BLUE_7, BLUE_8, BLUE_9, BLUE_10, BLUE_MAJOR,
  GREEN_10, GREEN_MAJOR,
} from "tvision-token/esm/light/base";

describe("colorUtil 测试", () => {
  test("测试 HEX 转 RGB", () => {
    expect(convertHexToRgb("#15c213")).toStrictEqual([21, 194, 19]);
  });

  test("无效 HEX 返回 [0,0,0]", () => {
    expect(convertHexToRgb("#1111111111")).toStrictEqual([0, 0, 0]);
  });
});

describe("getColorByRankInMajor 测试", () => {
  test("排名越靠前颜色越深，覆盖全部档位", () => {
    const shades = Array.from({ length: 10 }, (_, rank) => getColorByRankInMajor(rank, BLUE_MAJOR));

    expect(shades).toStrictEqual([BLUE_10, BLUE_9, BLUE_8, BLUE_7, BLUE_6, BLUE_5, BLUE_4, BLUE_3, BLUE_2, BLUE_1]);
  });

  test("主色为空或不在色板内时使用蓝色系", () => {
    expect(getColorByRankInMajor(0, "")).toBe(BLUE_10);
    expect(getColorByRankInMajor(1, "")).toBe(BLUE_9);
    expect(getColorByRankInMajor(1, "#123456")).toBe(BLUE_9);
  });

  test("主色不区分大小写", () => {
    expect(getColorByRankInMajor(0, GREEN_MAJOR.toLowerCase())).toBe(GREEN_10);
  });

  test("在指定的色系内取色", () => {
    expect(getColorByRankInMajor(0, GREEN_MAJOR)).toBe(GREEN_10);
  });

  test("排名超出档位数时停留在最浅的一档", () => {
    expect(getColorByRankInMajor(9, BLUE_MAJOR)).toBe(BLUE_1);
    expect(getColorByRankInMajor(10, BLUE_MAJOR)).toBe(BLUE_1);
    expect(getColorByRankInMajor(25, BLUE_MAJOR)).toBe(BLUE_1);
  });

  test("非整数排名向下取整", () => {
    expect(getColorByRankInMajor(1.9, BLUE_MAJOR)).toBe(BLUE_9);
  });

  test("负数或非有限数按第 0 名处理", () => {
    expect(getColorByRankInMajor(-1, BLUE_MAJOR)).toBe(BLUE_10);
    expect(getColorByRankInMajor(Number.NaN, BLUE_MAJOR)).toBe(BLUE_10);
    expect(getColorByRankInMajor(Number.POSITIVE_INFINITY, BLUE_MAJOR)).toBe(BLUE_10);
    expect(getColorByRankInMajor(undefined, BLUE_MAJOR)).toBe(BLUE_10);
  });
});

describe("getContrastTextColor 测试", () => {
  test("浅色背景使用黑色文字", () => {
    expect(getContrastTextColor(BLUE_1)).toBe("#000000");
    expect(getContrastTextColor(BLUE_2)).toBe("#000000");
  });

  test("深色背景使用白色文字", () => {
    expect(getContrastTextColor(BLUE_MAJOR)).toBe("#FFFFFF");
    expect(getContrastTextColor(BLUE_10)).toBe("#FFFFFF");
  });

  test("在黑白对比度的分界附近选择对比度更高的一侧", () => {
    // #757575 与白字的对比度略高于黑字，#767676 与黑字的对比度略高于白字
    expect(getContrastTextColor("#757575")).toBe("#FFFFFF");
    expect(getContrastTextColor("#767676")).toBe("#000000");
  });

  test("无效颜色按黑色背景处理，使用白色文字", () => {
    expect(getContrastTextColor("not-a-color")).toBe("#FFFFFF");
  });

  test("支持 3 位 HEX", () => {
    expect(getContrastTextColor("#FFF")).toBe("#000000");
    expect(getContrastTextColor("#000")).toBe("#FFFFFF");
  });
});

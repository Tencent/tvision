import { describe, expect, test } from 'vitest';
import {
  appendTicksToCount, calculateTicksOfSingleValue, d3Ticks, d3TicksForLog, forceStepTicksBaseTransform,
  forceTicks, forceTicksBaseTransform, niceLinear, parseNiceOptions, stepTicks, ticks, ticksBaseTransform,
} from '@tvision-charts/src/widget/chartWordcloudShape/word-cloud-shape/scale/utils/tick-sample';
import { stepTicks as stepIntegerTicks, ticks as integerTicks } from '@tvision-charts/src/widget/chartWordcloudShape/word-cloud-shape/scale/utils/tick-sample-int';
import { wilkinsonExtended } from '@tvision-charts/src/widget/chartWordcloudShape/word-cloud-shape/scale/utils/tick-wilkinson-extended';

describe('异形词云刻度采样', () => {
  test('小数刻度支持降序、整数限定和单点值', () => {
    expect(d3Ticks(-0.8, 0.8, 4)).toEqual([-0.5, 0, 0.5]);
    expect(d3Ticks(0.8, -0.8, 4)).toEqual([0.5, 0, -0.5]);
    expect(d3Ticks(-1.5, 1.5, 12, { noDecimals: true })).toEqual([-1, 0, 1]);
    expect(d3Ticks(2, 2, 5)).toEqual([2]);
    expect(d3Ticks(0, 10, 0)).toEqual([]);
    expect(ticks(2, 2, 3)).toContain(2);
    expect(ticks(-2, 7, 5)).toEqual([-2, 0, 2, 4, 6, 8]);
  });

  test.each([
    [0, [0, 1, 2]],
    [-Number.MIN_VALUE, [-2, -1, 0]],
    [0.2, [0, 0.2, 0.4]],
    [-0.2, [-0.4, -0.2, 0]],
  ])('单点 %s 以固定步长向数据所在一侧扩展', (value, expected) => {
    expect(calculateTicksOfSingleValue(value, 3)).toEqual(expected);
  });

  test('同号刻度补齐保持符号，跨零域交替补齐两侧', () => {
    expect(appendTicksToCount([-4, -2], 4, 2)).toEqual([-8, -6, -4, -2]);
    expect(appendTicksToCount([2, 4], 4, 2)).toEqual([2, 4, 6, 8]);
    expect(appendTicksToCount([-2, 0, 2], 6, 2)).toEqual([-4, -2, 0, 2, 4, 6]);
  });

  test('固定数量保留两个端点，固定间隔保留方向', () => {
    expect(forceTicks(6, 2, 3)).toEqual([6, 4, 2]);
    expect(forceTicks(3, 3, 8)).toEqual([3]);
    expect(forceTicks(2, 3, 0)).toEqual([]);
    expect(stepTicks(8, 1, 3)).toEqual([7, 4, 1]);
    expect(stepTicks(1, 3, Infinity)).toEqual([1]);
  });

  test('取整域延伸边界并保留降序，强制边界同时限制刻度输出', () => {
    expect(niceLinear([8.1, 3.2, 0.8], 4)).toEqual([10, 3.2, 0]);
    const both = parseNiceOptions([2, 4, 8], { forceMin: 3, forceMax: 7 });
    expect(both.niceDomain).toEqual([3, 4, 7]);
    expect([2, 3, 7, 8].filter(both.domainValidator)).toEqual([3, 7]);
    const min = parseNiceOptions([2, 8], { min: 3, forceMax: 7 });
    expect(min.niceType).toBe('min');
    expect([6, 7, 8].filter(min.domainValidator)).toEqual([6, 7]);
    const max = parseNiceOptions([2, 8], { forceMin: 3, max: 7 });
    expect(max.niceType).toBe('max');
    expect([2, 3, 4].filter(max.domainValidator)).toEqual([3, 4]);
    expect(parseNiceOptions([8, 2], { min: 0, max: 10 }).niceDomain).toEqual([0, 10]);
  });

  test('对数域生成指数和倍数刻度，负值和降序域保持原符号和方向', () => {
    const exp10 = (value: number) => 10 ** value;
    expect(forceTicksBaseTransform(1, 1000, 4, Math.log10, exp10)).toEqual([1, 10, 100, 1000]);
    expect(forceStepTicksBaseTransform(1, 1000, 2, Math.log10, exp10)).toEqual([1, 100]);
    expect(ticksBaseTransform(1, 1000, 4, 10, Math.log10, exp10)).toEqual([1, 10, 100, 1000]);
    const multiples = d3TicksForLog(20, 0.2, 8, 10, Math.log10, exp10);
    expect(multiples.slice(0, 5)).toEqual([20, 10, 9, 8, 7]);
    expect(multiples.at(-1)).toBe(0.2);
    const negativeLog = (value: number) => -Math.log10(-value);
    const negativeExp = (value: number) => -(10 ** -value);
    expect(d3TicksForLog(-90, -2, 8, 10, negativeLog, negativeExp)).toEqual([
      -90, -80, -70, -60, -50, -40, -30, -20, -10, -9, -8, -7, -6, -5, -4, -3, -2,
    ]);
  });

  test('整数采样处理小数输入、降序，以及是否允许超出请求的数量', () => {
    expect(integerTicks(0.5, 10.8, 5, true)).toEqual([0, 2, 4, 6, 8, 10]);
    expect(integerTicks(10.8, 0.5, 5)).toEqual([9, 6, 3, 0]);
    expect(integerTicks(4.1, 4.9, 6)).toEqual([4]);
    expect(integerTicks(0, 10, 0)).toEqual([]);
    expect(stepIntegerTicks(2, 9, 3)).toEqual([2, 5, 8]);
  });

  test('Wilkinson 选择覆盖原始边界的等距刻度并处理退化区间', () => {
    const decimal = wilkinsonExtended(0.94, 1, 5);
    expect(decimal[0]).toBeLessThanOrEqual(0.94);
    expect(decimal.at(-1)).toBeGreaterThanOrEqual(1);
    expect(decimal.slice(1).every((tick, index) => (
      Math.abs(tick - decimal[index] - (decimal[1] - decimal[0])) < 1e-10
    ))).toBe(true);
    const signed = wilkinsonExtended(-1.1, 3.9, 6);
    expect(signed[0]).toBeLessThanOrEqual(-1.1);
    expect(signed.at(-1)).toBeGreaterThanOrEqual(3.9);
    expect(signed).toContain(0);
    expect(wilkinsonExtended(8, 8, 5)).toEqual([8]);
    expect(wilkinsonExtended(1, 8, 1)).toEqual([1]);
    expect(wilkinsonExtended(NaN, 8, 5)).toEqual([]);
  });
});

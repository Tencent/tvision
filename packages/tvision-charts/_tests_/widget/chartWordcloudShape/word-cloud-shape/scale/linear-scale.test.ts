import { describe, expect, test } from 'vitest';
import { LinearScale } from '@tvision-charts/src/widget/chartWordcloudShape/word-cloud-shape/scale/linear-scale';

describe('异形词云连续色标与数值映射', () => {
  test('三段色阶保留配置颜色，并在相邻颜色之间插值', () => {
    const scale = new LinearScale()
      .domain([0, 5, 10])
      .range(['#000000', '#ff0000', '#ffffff']);
    expect([0, 2.5, 5, 7.5, 10].map(value => String(scale.scale(value)).replaceAll(' ', ''))).toEqual([
      'rgb(0,0,0)', 'rgb(128,0,0)', 'rgb(255,0,0)', 'rgb(255,128,128)', 'rgb(255,255,255)',
    ]);
  });

  test('反向数值域可双向映射，开启钳制后输入与逆映射均保持在边界内', () => {
    const scale = new LinearScale().domain([10, 0]).range([0, 100]).clamp(true).unknown('缺失');
    expect(scale.scale(8)).toBeCloseTo(20);
    expect(scale.invert(20)).toBeCloseTo(8);
    expect(scale.invert(180)).toBe(0);
    expect(scale.scale(12)).toBe(0);
    expect(scale.scale(NaN)).toBe('缺失');
    const clone = scale.clone().rangeRound([0, 16]);
    expect(clone.scale(8)).toBe(3);
    expect(scale.scale(8)).toBeCloseTo(20);
  });

  test('可视窗口缩小后刻度、反查和整数步长基于同一区间', () => {
    const scale = new LinearScale().domain([0, 100]).range([0, 400]).rangeFactor([0.25, 0.75]);
    expect(scale.calculateVisibleDomain([0, 400])).toEqual([25, 75]);
    expect(scale.scale(50)).toBe(200);
    expect(scale.forceTicks(3)).toEqual([25, 50, 75]);
    expect(scale.stepTicks(25)).toEqual([25, 50, 75]);
    expect(scale.ticks(3, { customTicks: input => [input.invert(0), input.invert(400)] })).toEqual([25, 75]);
  });

  test('补齐刻度端点后保留单侧约束', () => {
    const original = [1.1, 8.9];
    expect(new LinearScale().domain(original).nice(4).domain()).toEqual([0, 10]);
    expect(new LinearScale().domain(original).niceMin(4).domain()).toEqual([0, 8.9]);
    expect(new LinearScale().domain(original).niceMax(4).domain()).toEqual([1.1, 10]);
    expect(original).toEqual([1.1, 8.9]);
  });

  test('窗口分步更新时重算映射和反查，复位后刻度回到原范围', () => {
    const scale = new LinearScale().domain([0, 100]).range([0, 400]);
    expect(scale.scale(25)).toBe(100);
    scale.rangeFactorStart(0.25).rangeFactorEnd(0.75);
    expect([scale.rangeFactorStart(), scale.rangeFactorEnd()]).toEqual([0.25, 0.75]);
    expect(scale.rangeFactor()).toEqual([0.25, 0.75]);
    expect(scale.scale(25)).toBe(0);
    expect(scale.invert(400)).toBe(75);
    scale.rangeFactor([0, 1]);
    expect(scale.rangeFactor()).toBeNull();
    expect(scale.invert(400)).toBe(100);
    expect(scale.tickData(2)).toEqual([
      { index: 0, tick: 0, value: 0 }, { index: 1, tick: 50, value: 0.5 }, { index: 2, tick: 100, value: 1 },
    ]);
  });

  test('强制边界过滤越界输入和刻度，并按新边界重算插值', () => {
    const scale = new LinearScale().domain([-4, 11]).range([0, 100]).unknown('越界');
    scale.nice(5, { forceMin: 0, forceMax: 10 });
    expect(scale.domain()).toEqual([0, 10]);
    expect([scale.scale(-1), scale.scale(5), scale.scale(11)]).toEqual(['越界', 50, '越界']);
    const ticks = scale.ticks(5);
    expect(ticks).toContain(0);
    expect(ticks.every(value => value >= 0 && value <= 10)).toBe(true);
  });

  test('鱼眼映射固定焦点和半径外的位置，放大焦点附近的间距', () => {
    const scale = new LinearScale().domain([0, 100]).range([0, 100]);
    scale.fishEye({ focus: 50, radius: 20 });
    expect([scale.scale(20), scale.scale(50), scale.scale(80)]).toEqual([20, 50, 80]);
    expect(scale.scale(55)).toBeGreaterThan(55);
    expect(scale.scale(45)).toBeLessThan(45);
    scale.fishEye(undefined, false, true);
    expect(scale.scale(55)).toBeCloseTo(55, 10);
  });

});

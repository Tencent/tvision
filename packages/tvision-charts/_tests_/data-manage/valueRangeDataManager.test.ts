import { describe, expect, test } from 'vitest';
import ValueDataManage from '@tvision-charts/src/data-manage/valueRangeDataManager';

describe('ValueDataManage.getValueRange', () => {
  test.each([
    [2, 3, 7, 9],
    [1, 3, 5, 9],
    [1, 4, 3, 9],
    [3, 3, 9, 9],
    [0, 5, -100, 100],
  ])('只统计闭区间 [%i, %i] 中的数据', (start, end, min, max) => {
    const values = [-100, 5, 7, 9, 3, 100];
    const manager = new ValueDataManage();
    manager.calculate(values, 2, null, null);

    expect(manager.getValueRange(values, start, end, null, null)).toEqual({ min, max, validate: true });
  });

  test('只重算两端的不完整分段，复用中间分段的缓存', () => {
    const values = [-100, 5, 7, 9, 3, 100];
    const manager = new ValueDataManage();
    const visited: number[] = [];
    const getValue = (value: number, index: number) => {
      visited.push(index);
      return value;
    };
    manager.calculate(values, 2, getValue, null);
    visited.length = 0;

    expect(manager.getValueRange(values, 1, 4, getValue, null)).toEqual({ min: 3, max: 9, validate: true });
    expect(visited).toEqual([1, 4]);
  });
});

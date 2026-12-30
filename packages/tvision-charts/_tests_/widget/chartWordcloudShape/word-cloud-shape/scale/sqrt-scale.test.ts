import { describe, expect, test } from 'vitest';
import { SqrtScale } from '@tvision-charts/src/widget/chartWordcloudShape/word-cloud-shape/scale/sqrt-scale';

describe('异形词云字号平方根映射', () => {
  test('权重以平方根分配字号，反查恢复权重，克隆可独立调整字号', () => {
    const scale = new SqrtScale().domain([0, 100]).range([10, 30]).clamp(true);
    expect([scale.scale(0), scale.scale(25), scale.scale(100)]).toEqual([10, 20, 30]);
    expect(scale.invert(20)).toBe(25);
    expect([scale.scale(-10), scale.scale(120)]).toEqual([10, 30]);
    const larger = scale.clone().range([20, 60]);
    expect(larger.scale(25)).toBe(40);
    expect(scale.scale(25)).toBe(20);
  });
});

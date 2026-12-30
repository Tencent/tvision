import { describe, expect, test } from 'vitest';
import { formatLabel } from '@tvision-charts/src/utils/commonUtil';

describe('formatLabel', () => {
  const params = {
    $vars: ['name', 'seriesName', 'value', 'percent'],
    name: '配置',
    seriesName: '股票',
    value: 120,
    percent: 60,
  };

  test('饼图标签同时替换名称、数值和占比', () => {
    expect(formatLabel('{a} {b} {c} ({d}%)', params)).toBe('配置 股票 120 (60%)');
  });

  test('只使用部分变量时，重复占位符和零值都能正常显示', () => {
    expect(formatLabel('{c}/{c} {b}', { ...params, value: 0 })).toBe('0/0 股票');
  });

  test('原样保留数据中的占位符和替换字符串', () => {
    expect(formatLabel('{b} {c}', { ...params, seriesName: '$&{c}' })).toBe('$&{c} 120');
  });

  test('保留未配置及未知的占位符', () => {
    expect(formatLabel('{a} {b} {x}', { $vars: ['name'], name: '配置' })).toBe('配置 {b} {x}');
    expect(formatLabel('{a} {b}', { $vars: params.$vars, seriesName: '合计' })).toBe('{a} 合计');
  });
});

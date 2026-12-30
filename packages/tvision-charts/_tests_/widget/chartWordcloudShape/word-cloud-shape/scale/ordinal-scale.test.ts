import { describe, expect, test } from 'vitest';
import { OrdinalScale } from '@tvision-charts/src/widget/chartWordcloudShape/word-cloud-shape/scale/ordinal-scale';

describe('异形词云分类色阶', () => {
  test('类别去重后按首次出现的顺序分配颜色，颜色用完后循环使用', () => {
    const scale = new OrdinalScale().domain(['研发', '设计', '研发', '运营']).range(['青', '蓝']);
    expect(scale.domain()).toEqual(['研发', '设计', '运营']);
    expect(['运营', '设计', '研发', '市场'].map(value => scale.scale(value))).toEqual(['青', '蓝', '青', '蓝']);
    expect(scale.domain()).toEqual(['研发', '设计', '运营', '市场']);
  });

  test('指定颜色覆盖调色板，配置未知色后不会扩充分类，克隆保留映射', () => {
    const scale = new OrdinalScale().domain(['正常', '异常']).range(['青', '黄'])
      .unknown('灰').specified({ 异常: '红' });
    expect(scale.scale('异常')).toBe('红');
    expect(scale.scale('缺失')).toBe('灰');
    expect(scale.domain()).toEqual(['正常', '异常']);
    const copy = scale.clone().range(['蓝', '绿']);
    expect(['正常', '异常', '缺失'].map(value => copy.scale(value))).toEqual(['蓝', '红', '灰']);
    expect(scale.scale('正常')).toBe('青');
  });
});

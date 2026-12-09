import { describe, expect, test, beforeEach } from 'vitest';
import {
  getDefaultLightTooltipFormatter,
  getDefaultTooltipMarker,
} from '../tooltipFormatter';

describe('Tooltip 格式化', () => {
  test('表格包含标题、数据行和预渲染行，并跳过空行', () => {
    const content = getDefaultLightTooltipFormatter({
      header: '时间',
      list: [['第一组', '0'], ['第二组', '12'], [], '<tr><td>备注</td></tr>'],
    });

    expect(content).toMatch(/<td colspan="2"[^>]*>\s*<span[^>]*>时间/);
    expect(content).toMatch(/第一组[\s\S]*>0<span>[\s\S]*第二组[\s\S]*>12<span>/);
    expect(content).toContain('<tr><td>备注</td></tr>');
    expect(content.match(/<tr\b/g)).toHaveLength(4);
    expect(getDefaultLightTooltipFormatter({ list: [] })).toBe('');
  });

  test.each([
    ['line', false], ['radar', false], ['pie', true], ['scatter', true], ['bar', false],
  ])('%s 生成符合系列形状的标记', (seriesType, rounded) => {
    const marker = getDefaultTooltipMarker({ seriesType, color: '#0052d9' });
    expect(marker).toContain('background-color:#0052d9');
    expect(marker.includes('border-radius:')).toBe(rounded);
  });

  test('颜色缺失或 CSS 格式无效时省略标记', () => {
    expect(getDefaultTooltipMarker({ seriesType: 'line', color: '' })).toBe('');
    expect(getDefaultTooltipMarker({ seriesType: 'line', color: 'red; blue' })).toBe('');
  });

  describe('[tooltip-formatter-mutates-row] 同一批数据重复格式化时保留行和值', () => {
    let verifyDefect: () => void;

    beforeEach(() => {
      const data = { list: [['延迟', '12ms']] };
      const first = getDefaultLightTooltipFormatter(data);
      expect(first).toContain('12ms');
      const observed = getDefaultLightTooltipFormatter(data);
      verifyDefect = () => {
        expect(observed).toBe(first);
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

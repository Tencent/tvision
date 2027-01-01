import { describe, expect, test } from 'vitest';
import { getDefaultTooltipFormatter } from '@tvision-charts/src/component/tooltip/tooltipFormatter';

describe('getDefaultTooltipFormatter', () => {
  test('重复格式化同一份数据时保留表头列数和每行末列的值', () => {
    const data = { header: '周一', list: [['成交额', '12 万'], ['成交量', '300 手']] };
    const first = getDefaultTooltipFormatter({}, data);
    const second = getDefaultTooltipFormatter({}, data);

    expect(second).toBe(first);
    expect(second).toContain('colspan="2"');
    expect(second).toContain('12 万');
    expect(second).toContain('300 手');
    expect(data.list).toEqual([['成交额', '12 万'], ['成交量', '300 手']]);
  });

  test('单列零值仍作为数值显示，空行和自定义行保持原有行为', () => {
    const row = ['0'];
    Object.freeze(row);
    const custom = '<tr><td>备注</td></tr>';
    const html = getDefaultTooltipFormatter({ valueColor: '#123456' }, { list: [row, [], custom] });

    expect(html).toContain('color:#123456');
    expect(html).toContain('>0<');
    expect(html).toContain(custom);
    expect(html).not.toContain('undefined<span>');
  });
});

import { describe, expect, test } from 'vitest';
import EventHandler from '@tvision-charts/src/event/EventHandler';
import { ChartPie } from '@tvision-charts/src/widget/chartPie/chartPie';
import ChartPieGroup from '@tvision-charts/src/widget/chartPie/chartPieGroup';

function createGroup(...pies: ChartPie[]) {
  const group = new ChartPieGroup(new EventHandler(), null);
  group.setRect({ x: 0, y: 0, width: 100, height: 100 }, true);
  group.setRadiusOuter(50);
  pies.forEach(pie => pie.setAnimation(false));
  group.addChildren(pies);
  return group;
}

describe('[pie-zero-total-percentage] 饼图提示数据的百分比', () => {
  test('可见扇区总值为零时，各项占比都为零', () => {
    const pies = [new ChartPie('股票', 0, {}), new ChartPie('债券', 0, {})];
    createGroup(...pies);
    expect(pies.map(pie => pie.buildTooltipInfo().percent)).toEqual([0, 0]);
  });

  test('悬停唯一的零值扇区时不补足到 100%', () => {
    const group = createGroup(new ChartPie('股票', 0, {}));
    const data = [];
    group.getHover(10, 0, data);
    expect(data).toMatchObject([{ items: [{ name: '股票', percent: 0 }] }]);
  });

  test('非零总值中合并项的小计为零时，各子项占比都为零', () => {
    const merged = new ChartPie('其他', 0, {
      value: 0,
      merged: [{ name: '债券', value: 0 }, { name: '现金', value: 0 }],
    });
    createGroup(new ChartPie('股票', 10, {}), merged);
    expect(merged.buildTooltipInfo()).toMatchObject({
      percent: 0,
      merged: [{ percent: 0 }, { percent: 0 }],
    });
  });

  test('总值非零时仍由最后一个扇区补足舍入差额', () => {
    const group = createGroup(...['股票', '债券', '现金'].map(name => new ChartPie(name, 1, {})));
    const data = [];
    group.getHover(-10, 0, data);
    expect(data).toMatchObject([{ items: [{ name: '现金', percent: 33.34 }] }]);
  });
});

import { describe, expect, test } from 'vitest';
import { BLUE_8, BLUE_9, BLUE_10, CYAN_9, CYAN_10 } from 'tvision-token/esm/light/base';
import { ChartTreemap } from '../chartTreemap';
import ChartTreemapGroup from '../chartTreemapGroup';

const createNode = (name: string, value: number, children: any[] = [], depth = 1) => (
  { data: { name }, value, children, depth }
);

const getLeafColors = (group: ChartTreemapGroup) => (
  ((group.children as any).data as ChartTreemap[]).map(item => item.resolveColor(group.color))
);

describe('ChartTreemapGroup 测试', () => {
  test('单层数据按排名取色，数值越大颜色越深', () => {
    const group = new ChartTreemapGroup(undefined, null);
    const children = group.transformToTreemapTree(
      [createNode('a', 30), createNode('b', 20), createNode('c', 10)],
      60,
    ) as ChartTreemap[];

    expect(children.map(item => item.resolveColor(''))).toStrictEqual([BLUE_10, BLUE_9, BLUE_8]);
  });

  test('排名不依赖数值本身，数值成比例变化时颜色保持不变', () => {
    const group = new ChartTreemapGroup(undefined, null);
    const children = group.transformToTreemapTree(
      [createNode('a', 60), createNode('b', 40), createNode('c', 20)],
      120,
    ) as ChartTreemap[];

    expect(children.map(item => item.resolveColor(''))).toStrictEqual([BLUE_10, BLUE_9, BLUE_8]);
  });

  test('乱序输入经布局排序后，仍按数值从大到小取色', () => {
    const group = new ChartTreemapGroup(undefined, null);
    const root = group.transformSeriesData({
      data: [{ name: 'b', value: 20 }, { name: 'c', value: 10 }, { name: 'a', value: 30 }],
      canvasSize: [100, 100],
    });
    const children = group.transformToTreemapTree(root.children, root.value) as ChartTreemap[];
    const names = children.map(item => item.getName());

    expect(names).toStrictEqual(['a', 'b', 'c']);
    expect(children.map(item => item.resolveColor(''))).toStrictEqual([BLUE_10, BLUE_9, BLUE_8]);
  });

  test('一级分组按顺序分配色系，组内叶子使用该分组的色系', () => {
    const group = new ChartTreemapGroup(undefined, null);
    const [firstGroup, secondGroup] = group.transformToTreemapTree(
      [
        createNode('first', 30, [createNode('a', 20, [], 2), createNode('b', 10, [], 2)]),
        createNode('second', 30, [createNode('c', 20, [], 2), createNode('d', 10, [], 2)]),
      ],
      60,
    ) as ChartTreemapGroup[];

    expect(getLeafColors(firstGroup)).toStrictEqual([BLUE_10, BLUE_9]);
    expect(getLeafColors(secondGroup)).toStrictEqual([CYAN_10, CYAN_9]);
  });

  test('更深层级的分组继承上级分组的色系', () => {
    const group = new ChartTreemapGroup(undefined, null);
    const [topGroup] = group.transformToTreemapTree(
      [
        createNode('top', 40, [
          createNode('middle', 30, [createNode('a', 30, [], 3)], 2),
          createNode('b', 10, [], 2),
        ]),
        createNode('other', 10, [createNode('c', 10, [], 2)]),
      ],
      50,
    ) as ChartTreemapGroup[];
    const middleGroup = ((topGroup.children as any).data as any[])[0] as ChartTreemapGroup;

    expect(getLeafColors(middleGroup)).toStrictEqual([BLUE_10]);
  });
});

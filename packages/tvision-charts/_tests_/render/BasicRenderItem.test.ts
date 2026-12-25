import { describe, expect, test } from 'vitest';
/**
 * packages/tvision-charts/src/render 单测
 */

import { FLOAT } from "@tvision-charts/src/utils/constant";
import BasicRenderItem from "@tvision-charts/src/render/BasicRenderItem";

describe("BasicRenderItem 测试", () => {
  test("测试 parent 和 children 的操作", () => {
    const item = new BasicRenderItem();
    const parentItem = new BasicRenderItem();
    const childItem = new BasicRenderItem();
    const childItem2 = new BasicRenderItem();

    // 添加一个父元素
    item.setParent(parentItem);
    expect(item.getParent()).toEqual(parentItem);

    // 添加一个子元素
    item.add(childItem);
    expect(item.getChildren()).toEqual([childItem]);

    // 删除一个子元素
    item.remove(childItem);
    expect(item.getChildren()).toEqual([]);

    // 批量添加子元素
    item.adds([childItem, childItem2]);
    expect(item.getChildren()).toEqual([childItem, childItem2]);

    // 批量删除子元素
    item.removes([childItem2]);
    expect(item.getChildren()).toEqual([childItem]);

    // 清空全部子元素
    item.clear();
    expect(item.getChildren()).toEqual([]);

    // 获取点击的子元素
    item.setRect({ x: 0, y: 0, width: 500, height: 500 });
    childItem.setRect({ x: 100, y: 100, width: 100, height: 100 });
    item.add(childItem);
    expect(item.getClickChild({ x: 0, y: 0 })).toEqual(undefined);

    // 获取 dirtyRect
    item.setRect({ x: 0, y: 0, width: 500, height: 500 });
    expect(item.getDirtyRect()).toEqual({
      x: 0,
      y: 0,
      width: 500,
      height: 500,
    });

    // 添加 dirtyRect
    item.addDirtyRect({ x: 600, y: 600, width: 100, height: 100 });
    expect(item.getDirtyRect()).toEqual({
      x: 0,
      y: 0,
      width: 700,
      height: 700,
    });

    // 设置 float 为
    item.setFloat(FLOAT.LEFT);
    expect(item.getFloat()).toEqual(FLOAT.LEFT);
    item.setFloat(FLOAT.RIGHT);
    expect(item.getFloat()).toEqual(FLOAT.RIGHT);

    // 设置 height
    item.setHeight(300);
    expect(item.getHeight()).toEqual(300);

    // 设置 width
    item.setWidth(100);
    expect(item.getWidth()).toEqual(100);

    // 设置 heightGrow
    item.setHeightGrow(2);
    expect(item.getHeightGrow()).toEqual(2);

    // 设置 heightShrink
    item.setHeightShrink(0.5);
    expect(item.getHeightShrink()).toEqual(0.5);

    // 设置 visible
    item.setVisible(false);
    expect(item.isVisible()).toEqual(false);

    item.clear();
    item.setRect({ x: 0, y: 0, width: 1000, height: 1000 });
    childItem.setRect({ x: 0, y: 0, width: 100, height: 100 });
    childItem2.setRect({ x: 500, y: 500, width: 100, height: 100 });
    item.adds([childItem, childItem2]);
    expect(item.getChildrenByPos({ x: 50, y: 50 })).toEqual([childItem]);
  });
});

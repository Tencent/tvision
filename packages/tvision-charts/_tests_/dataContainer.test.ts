import { describe, expect, test, vi } from 'vitest';
import DataContainer from "@tvision-charts/src/dataContainer";

/** 实现了 getXValueRange 的散点系列替身 */
function scatterLike(xIndex: number, range: any, visible = true) {
  return {
    getXAxisIndex: () => xIndex,
    getXValueRange: () => range,
    isVisible: () => visible,
  };
}

/** 未实现 getXAxisIndex 的系列替身（如 HBar），必须被安全跳过 */
function hbarLike() {
  return {
    getYAxisIndex: () => 0,
    isVisible: () => true,
  };
}

/** 普通折线系列替身：有 getXAxisIndex，但没有 getXValueRange */
function lineLike(xIndex: number, values: any[] = [], visible = true, yIndex = 0) {
  return {
    getXAxisIndex: () => xIndex,
    getYAxisIndex: () => yIndex,
    getValueArray: () => values,
    isVisible: () => visible,
  };
}

function buildContainer(pipelines: any[]) {
  const container = new DataContainer({} as any, {} as any, {} as any);
  vi.spyOn(container, "getPipelines").mockReturnValue(pipelines as any);
  return container;
}

describe("DataContainer x 分量取值范围收集", () => {
  test("合并同一横轴上多个散点系列的 x 范围", () => {
    const container = buildContainer([
      scatterLike(0, { min: 1, max: 10, validate: true }),
      scatterLike(0, { min: -3, max: 4, validate: true }),
    ]);
    const range = container.getXComponentValueRange(0);
    expect(range.min).toBe(-3);
    expect(range.max).toBe(10);
    expect(range.validate).toBe(true);
  });

  test("只统计对应横轴上的系列", () => {
    const container = buildContainer([
      scatterLike(0, { min: 1, max: 10, validate: true }),
      scatterLike(1, { min: 100, max: 200, validate: true }),
    ]);
    expect(container.getXComponentValueRange(0).max).toBe(10);
    expect(container.getXComponentValueRange(1).min).toBe(100);
  });

  test("不可见的系列不参与范围计算（图例联动）", () => {
    const container = buildContainer([
      scatterLike(0, { min: 1, max: 10, validate: true }),
      scatterLike(0, { min: 50, max: 80, validate: true }, false),
    ]);
    expect(container.getXComponentValueRange(0).max).toBe(10);
  });

  test("没有散点系列时返回 validate: false", () => {
    const container = buildContainer([lineLike(0)]);
    expect(container.getXComponentValueRange(0).validate).toBe(false);
  });

  // 回归：HBar 等 pipeline 没有 getXAxisIndex，早期实现先调用它导致整张图崩掉
  test("未实现 getXAxisIndex 的 pipeline 被安全跳过而不抛错", () => {
    const container = buildContainer([hbarLike(), hbarLike()]);
    expect(() => container.getXComponentValueRange(0)).not.toThrow();
    expect(() => container.hasXComponentSeries(0)).not.toThrow();
    expect(container.hasXComponentSeries(0)).toBe(false);
  });

  test("散点系列与不支持 x 分量的系列混合时只取散点的范围", () => {
    const container = buildContainer([
      hbarLike(),
      lineLike(0),
      scatterLike(0, { min: 2, max: 7, validate: true }),
    ]);
    expect(container.hasXComponentSeries(0)).toBe(true);
    expect(container.getXComponentValueRange(0)).toEqual({
      min: 2,
      max: 7,
      validate: true,
    });
  });

  test("hasXComponentSeries 区分横轴索引", () => {
    const container = buildContainer([
      scatterLike(1, { min: 1, max: 2, validate: true }),
    ]);
    expect(container.hasXComponentSeries(0)).toBe(false);
    expect(container.hasXComponentSeries(1)).toBe(true);
  });
});

// 回归：双数值轴下折线曾拿到空索引区间，既不参与纵轴数值域计算，也被画到画布外。
// 绘制区间（CoordinateControl）与数值域区间（Coordinate.handleRange）必须取同一个长度。
describe("DataContainer 按索引定位系列的数据长度兜底", () => {
  test("取该纵轴上最长的折线数据长度", () => {
    const container = buildContainer([
      lineLike(0, [1, 2, 3]),
      lineLike(0, [1, 2, 3, 4, 5]),
    ]);
    expect(container.getMaxIndexedDataLength(0)).toBe(5);
  });

  test("散点系列不按索引定位，不参与统计", () => {
    const container = buildContainer([
      scatterLike(0, { min: 1, max: 10, validate: true }),
    ]);
    expect(container.getMaxIndexedDataLength(0)).toBe(0);
  });

  test("不可见的系列不参与统计", () => {
    const container = buildContainer([lineLike(0, [1, 2, 3, 4], false)]);
    expect(container.getMaxIndexedDataLength(0)).toBe(0);
  });

  test("按纵轴索引过滤", () => {
    const container = buildContainer([
      lineLike(0, [1, 2, 3], true, 0),
      lineLike(0, [1, 2, 3, 4, 5, 6], true, 1),
    ]);
    expect(container.getMaxIndexedDataLength(0)).toBe(3);
    expect(container.getMaxIndexedDataLength(1)).toBe(6);
  });

  test("传入横轴索引时同时按横轴过滤", () => {
    const container = buildContainer([
      lineLike(0, [1, 2, 3]),
      lineLike(1, [1, 2, 3, 4, 5]),
    ]);
    expect(container.getMaxIndexedDataLength(0, 0)).toBe(3);
    expect(container.getMaxIndexedDataLength(0, 1)).toBe(5);
    // 不传横轴索引时不按横轴过滤
    expect(container.getMaxIndexedDataLength(0)).toBe(5);
  });

  test("未实现 getValueArray 的 pipeline 被安全跳过", () => {
    const container = buildContainer([hbarLike()]);
    expect(() => container.getMaxIndexedDataLength(0)).not.toThrow();
    expect(container.getMaxIndexedDataLength(0)).toBe(0);
  });
});

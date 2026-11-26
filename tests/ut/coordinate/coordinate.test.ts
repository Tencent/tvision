import { Coordinate } from "../../../packages/tvision-charts/src/coordinate/coordinate";
import HorizontalValueAxis from "../../../packages/tvision-charts/src/coordinate/horizontalValueAxis";
import VerticalValueAxis from "../../../packages/tvision-charts/src/coordinate/verticalValueAxis";
import HorizontalCategoryAxis from "../../../packages/tvision-charts/src/coordinate/horizontalCategoryAxis";
import { pointMultiplyMatrix } from "../../../packages/tvision-charts/src/utils/matrixUtil";

/** 绘图区：左下角 (50, 250)，宽 200，高 200，即 x∈[50,250]、y∈[50,250] */
const ORIGIN = { x: 50, y: 250 };
const AXIS_LENGTH = 200;

/**
 * 构造一个横纵轴均为数值轴的坐标系
 */
function buildValueValueCoordinate(
  xRange: { min: number; max: number },
  yRange: { min: number; max: number },
  axisParam: { xAxis?: any; yAxis?: any } = {}
) {
  const horizontalAxis = new HorizontalValueAxis();
  horizontalAxis.setAxisParam(axisParam.xAxis || {});
  horizontalAxis.setOrigin({ ...ORIGIN });
  horizontalAxis.setAxisLength(AXIS_LENGTH);
  horizontalAxis.setScaleInfo({
    minSupport: xRange.min,
    maxSupport: xRange.max,
  } as any);

  const verticalAxis = new VerticalValueAxis();
  verticalAxis.setAxisParam(axisParam.yAxis || {});
  verticalAxis.setOrigin({ ...ORIGIN });
  verticalAxis.setAxisLength(AXIS_LENGTH);
  verticalAxis.setScaleInfo({
    minSupport: yRange.min,
    maxSupport: yRange.max,
  } as any);

  const coordinate = new Coordinate();
  coordinate.setHorizontalAxisArray([horizontalAxis]);
  coordinate.setVerticalAxisArray([verticalAxis]);
  return coordinate;
}

describe("Coordinate 双数值轴变换矩阵", () => {
  test("(xMin, yMin) 映射到绘图区左下角，(xMax, yMax) 映射到右上角", () => {
    const coordinate = buildValueValueCoordinate(
      { min: 0, max: 10 },
      { min: 0, max: 20 }
    );
    const matrix = coordinate.createTransformMatrix(0, 0);
    expect(matrix).toBeTruthy();

    const leftBottom = pointMultiplyMatrix({ x: 0, y: 0 }, matrix);
    expect(leftBottom.x).toBeCloseTo(50);
    expect(leftBottom.y).toBeCloseTo(250);

    const rightTop = pointMultiplyMatrix({ x: 10, y: 20 }, matrix);
    expect(rightTop.x).toBeCloseTo(250);
    expect(rightTop.y).toBeCloseTo(50);
  });

  test("中间值按比例落位，x 与 y 各自独立缩放", () => {
    const coordinate = buildValueValueCoordinate(
      { min: 0, max: 10 },
      { min: 0, max: 20 }
    );
    const matrix = coordinate.createTransformMatrix(0, 0);

    // x=2.5 位于横轴 25% 处 -> 50 + 0.25 * 200 = 100
    // y=15 位于纵轴 75% 处 -> 250 - 0.75 * 200 = 100
    const point = pointMultiplyMatrix({ x: 2.5, y: 15 }, matrix);
    expect(point.x).toBeCloseTo(100);
    expect(point.y).toBeCloseTo(100);
  });

  test("非零起点的数值域按 minSupport 平移", () => {
    const coordinate = buildValueValueCoordinate(
      { min: 1, max: 15 },
      { min: 3, max: 9 }
    );
    const matrix = coordinate.createTransformMatrix(0, 0);

    const leftBottom = pointMultiplyMatrix({ x: 1, y: 3 }, matrix);
    expect(leftBottom.x).toBeCloseTo(50);
    expect(leftBottom.y).toBeCloseTo(250);

    // x=8 是 [1,15] 的中点，y=6 是 [3,9] 的中点
    const middle = pointMultiplyMatrix({ x: 8, y: 6 }, matrix);
    expect(middle.x).toBeCloseTo(150);
    expect(middle.y).toBeCloseTo(150);
  });

  test("不发生 x/y 轴向交换：x 分量只影响横向位置", () => {
    const coordinate = buildValueValueCoordinate(
      { min: 0, max: 10 },
      { min: 0, max: 10 }
    );
    const matrix = coordinate.createTransformMatrix(0, 0);

    const a = pointMultiplyMatrix({ x: 10, y: 0 }, matrix);
    // x 取最大、y 取最小 -> 右下角
    expect(a.x).toBeCloseTo(250);
    expect(a.y).toBeCloseTo(250);

    const b = pointMultiplyMatrix({ x: 0, y: 10 }, matrix);
    // x 取最小、y 取最大 -> 左上角
    expect(b.x).toBeCloseTo(50);
    expect(b.y).toBeCloseTo(50);
  });

  test("取值范围退化为单点时不产生除零", () => {
    const coordinate = buildValueValueCoordinate(
      { min: 5, max: 5 },
      { min: 7, max: 7 }
    );
    const matrix = coordinate.createTransformMatrix(0, 0);
    expect(matrix).toBeTruthy();

    const point = pointMultiplyMatrix({ x: 5, y: 7 }, matrix);
    expect(Number.isFinite(point.x)).toBe(true);
    expect(Number.isFinite(point.y)).toBe(true);
  });

  test("纵轴 inverse 时数值增大方向朝下", () => {
    const coordinate = buildValueValueCoordinate(
      { min: 0, max: 10 },
      { min: 0, max: 10 },
      { yAxis: { inverse: true } }
    );
    const matrix = coordinate.createTransformMatrix(0, 0);

    const yMin = pointMultiplyMatrix({ x: 0, y: 0 }, matrix);
    expect(yMin.y).toBeCloseTo(50);

    const yMax = pointMultiplyMatrix({ x: 0, y: 10 }, matrix);
    expect(yMax.y).toBeCloseTo(250);
  });

  test("缺少 scaleInfo 时返回空而不抛错", () => {
    const horizontalAxis = new HorizontalValueAxis();
    horizontalAxis.setAxisParam({});
    horizontalAxis.setOrigin({ ...ORIGIN });
    horizontalAxis.setAxisLength(AXIS_LENGTH);

    const verticalAxis = new VerticalValueAxis();
    verticalAxis.setAxisParam({});
    verticalAxis.setOrigin({ ...ORIGIN });
    verticalAxis.setAxisLength(AXIS_LENGTH);

    const coordinate = new Coordinate();
    coordinate.setHorizontalAxisArray([horizontalAxis]);
    coordinate.setVerticalAxisArray([verticalAxis]);

    expect(() => coordinate.createTransformMatrix(0, 0)).not.toThrow();
    expect(coordinate.createTransformMatrix(0, 0)).toBeUndefined();
  });
});

describe("Coordinate.isCategoryAxis 轴类型判定", () => {
  test("空配置判定为数值轴", () => {
    expect(Coordinate.isCategoryAxis({} as any)).toBe(false);
  });

  test("显式声明 value 判定为数值轴", () => {
    expect(Coordinate.isCategoryAxis({ type: "value" } as any)).toBe(false);
  });

  test("显式声明 category 判定为类目轴（即使没有 data）", () => {
    expect(Coordinate.isCategoryAxis({ type: "category" } as any)).toBe(true);
  });

  test("提供 data 但未声明 type 判定为类目轴", () => {
    expect(
      Coordinate.isCategoryAxis({ data: ["周一", "周二"] } as any)
    ).toBe(true);
  });

  test("显式声明 value 时 data 不改变判定结果", () => {
    expect(
      Coordinate.isCategoryAxis({ type: "value", data: [1, 2] } as any)
    ).toBe(false);
  });

  test("空轴对象返回 false", () => {
    expect(Coordinate.isCategoryAxis(null as any)).toBe(false);
    expect(Coordinate.isCategoryAxis(undefined as any)).toBe(false);
  });
});

describe("Coordinate 既有类目+数值轴组合不受影响", () => {
  test("横轴为类目轴时仍走类目索引分支", () => {
    const horizontalAxis = new HorizontalCategoryAxis();
    horizontalAxis.setAxisParam({ data: ["a", "b", "c"] } as any);
    horizontalAxis.setOrigin({ ...ORIGIN });
    horizontalAxis.setAxisLength(AXIS_LENGTH);

    const verticalAxis = new VerticalValueAxis();
    verticalAxis.setAxisParam({});
    verticalAxis.setOrigin({ ...ORIGIN });
    verticalAxis.setAxisLength(AXIS_LENGTH);
    verticalAxis.setScaleInfo({ minSupport: 0, maxSupport: 10 } as any);

    const coordinate = new Coordinate();
    coordinate.setHorizontalAxisArray([horizontalAxis]);
    coordinate.setVerticalAxisArray([verticalAxis]);

    const matrix = coordinate.createTransformMatrix(0, 0);
    expect(matrix).toBeTruthy();

    // 逻辑 x 是类目索引：索引 0 在左边界，索引 2 在右边界
    const first = pointMultiplyMatrix({ x: 0, y: 0 }, matrix);
    expect(first.x).toBeCloseTo(50);
    const last = pointMultiplyMatrix({ x: 2, y: 0 }, matrix);
    expect(last.x).toBeCloseTo(250);
  });
});

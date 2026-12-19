// @vitest-environment jsdom
import { describe, expect, test } from "vitest";
import ChartBar from "../chartBar";
import { Coordinate } from "../../../coordinate/coordinate";
import HorizontalValueAxis from "../../../coordinate/horizontalValueAxis";
import HorizontalCategoryAxis from "../../../coordinate/horizontalCategoryAxis";
import VerticalValueAxis from "../../../coordinate/verticalValueAxis";
import VerticalCategoryAxis from "../../../coordinate/verticalCategoryAxis";

/** 绘图区：左下角 (100, 300)，宽 500，高 300 */
const ORIGIN = { x: 100, y: 300 };
const X_AXIS_LENGTH = 500;
const Y_AXIS_LENGTH = 300;
/** 数值轴 0 ~ 100 映射到 500px，即 5px / 单位 */
const VALUE_MIN = 0;
const VALUE_MAX = 100;
const CATEGORIES = ["a", "b", "c"];

/** 纵轴轴线宽 1，绘制时带 0.5 像素对齐平移，实际占 [100, 101]，柱子让位后的起点 */
const TRIMMED_X = 101;

const round = (n: number) => Math.round(n * 1e6) / 1e6;

interface BarOption {
  /** 叠加后的值（堆叠时为前序累加） */
  values: number[];
  /** 当前系列的原值 */
  trueValues: number[];
  min?: number;
  max?: number;
}

function createCoordinate(horizontalAxis: any, verticalAxis: any) {
  const coordinate = new Coordinate();
  coordinate.setHorizontalAxisArray([horizontalAxis]);
  coordinate.setVerticalAxisArray([verticalAxis]);
  coordinate.setOrigin(ORIGIN.x, ORIGIN.y);
  return coordinate;
}

/**
 * 横向条形图的坐标系：横轴数值、纵轴类目，纵轴轴线默认在绘图区左边缘
 */
function createHorizontalCoordinate(yAxis: any = {}, axisLineX = ORIGIN.x, min = VALUE_MIN, max = VALUE_MAX) {
  const horizontalAxis = new HorizontalValueAxis();
  horizontalAxis.setAxisParam({ type: "value" });
  horizontalAxis.setStart({ ...ORIGIN });
  horizontalAxis.setEnd({ x: ORIGIN.x + X_AXIS_LENGTH, y: ORIGIN.y });
  horizontalAxis.setOrigin({ ...ORIGIN });
  horizontalAxis.setAxisLength(X_AXIS_LENGTH);
  horizontalAxis.setScaleInfo({ minSupport: min, maxSupport: max } as any);

  const verticalAxis = new VerticalCategoryAxis();
  verticalAxis.setAxisParam({ type: "category", data: CATEGORIES, ...yAxis });
  verticalAxis.setStart({ x: axisLineX, y: ORIGIN.y });
  verticalAxis.setEnd({ x: axisLineX, y: ORIGIN.y - Y_AXIS_LENGTH });
  verticalAxis.setOrigin({ ...ORIGIN });
  verticalAxis.setAxisLength(Y_AXIS_LENGTH);

  return createCoordinate(horizontalAxis, verticalAxis);
}

/**
 * 柱状图的坐标系：横轴类目、纵轴数值，横轴轴线默认在绘图区底边
 */
function createColumnCoordinate(xAxis: any = {}, axisLineY = ORIGIN.y, min = VALUE_MIN, max = VALUE_MAX) {
  const horizontalAxis = new HorizontalCategoryAxis();
  horizontalAxis.setAxisParam({ type: "category", data: CATEGORIES, ...xAxis });
  horizontalAxis.setStart({ x: ORIGIN.x, y: axisLineY });
  horizontalAxis.setEnd({ x: ORIGIN.x + X_AXIS_LENGTH, y: axisLineY });
  horizontalAxis.setOrigin({ ...ORIGIN });
  horizontalAxis.setAxisLength(X_AXIS_LENGTH);
  // 对齐 HorizontalCategoryAxis.calculate()：类目轴两侧各留半个类目宽度的 boundaryGap
  const halfBand = X_AXIS_LENGTH / CATEGORIES.length / 2;
  horizontalAxis.setMatrixPaddings({ paddingLeft: halfBand, paddingRight: halfBand, paddingTop: 0, paddingBottom: 0 });

  const verticalAxis = new VerticalValueAxis();
  verticalAxis.setAxisParam({ type: "value" });
  verticalAxis.setStart({ ...ORIGIN });
  verticalAxis.setEnd({ x: ORIGIN.x, y: ORIGIN.y - Y_AXIS_LENGTH });
  verticalAxis.setOrigin({ ...ORIGIN });
  verticalAxis.setAxisLength(Y_AXIS_LENGTH);
  verticalAxis.setScaleInfo({ minSupport: min, maxSupport: max } as any);

  return createCoordinate(horizontalAxis, verticalAxis);
}

/**
 * 构造单系列柱子并完成点位计算
 * @param borderWidth 柱子边框宽度，对应 series.itemStyle.barBorderWidth；不传表示不调用 setBorderWidth
 */
function createBar(option: BarOption, coordinate: any, xAxisType: "value" | "category" = "value", borderWidth?: any) {
  const { values, trueValues } = option;
  const eventHandler = { dispatchPropertyChangeEvent: () => undefined } as any;
  const optionManager = {
    getFromOption: (path: string) => {
      if (path === "series") {
        return [{ barGap: 2 }];
      }
      return path === "xAxis.0.type" ? xAxisType : undefined;
    },
  } as any;
  const bar: any = new ChartBar(optionManager, { data: trueValues }, eventHandler);
  bar.setChart({ coordinateControl: { coordinate } });
  // 与 chartBarComponent 一致：矩阵来自 coordinate.createTransformMatrix
  bar.setMatrix(coordinate.createTransformMatrix(0, 0), true);
  bar.setGroupCount(1);
  bar.setIndex(0);
  bar.seriesIndex = 0;
  bar.setXAxisIndex(0);
  bar.setYAxisIndex(0);
  bar.setColor("#0052D9");
  bar.setPercent("40%");
  bar.setBarMinHeight(2);
  bar.setIndexRange(0, values.length - 1, true);
  bar.areas = { values };
  if (borderWidth !== undefined) {
    bar.setBorderWidth(borderWidth);
  }
  bar.calculatePointInfo();
  return bar;
}

/** 绘制柱子，返回记录了 canvas 调用的 ctx */
function drawBar(bar: any) {
  const ctx = createRecordingCtx();
  bar.drawBars(ctx, bar.pointInfoList);
  return ctx;
}

/** 每根柱子的矩形，以及是否跳过贴轴一侧（左侧 / 下侧）的描边 */
function getRects(bar: any) {
  return bar.pointInfoList.map((pointInfo: any) => {
    const rect = pointInfo.getAdditionalDataByKey("barRect");
    return {
      x: round(rect.x),
      y: round(rect.y),
      width: round(rect.width),
      height: round(rect.height),
      hideLeftBorder: pointInfo.getAdditionalDataByKey("hideLeftBorder"),
      hideBottomBorder: pointInfo.getAdditionalDataByKey("hideBottomBorder"),
    };
  });
}

/**
 * 只记录调用、不依赖真实 canvas 的 ctx
 */
function createRecordingCtx() {
  const ops: Array<{ kind: "method" | "prop"; name: string; args?: any[]; value?: any }> = [];
  const state: any = {};
  const ctx: any = new Proxy(state, {
    get(target, prop: string) {
      if (prop === "__ops") {
        return ops;
      }
      if (prop in target) {
        return target[prop];
      }
      return (...args: any[]) => {
        ops.push({ kind: "method", name: prop, args });
      };
    },
    set(target, prop: string, value) {
      ops.push({ kind: "prop", name: prop, value });
      target[prop] = value;
      return true;
    },
  });
  return ctx;
}

interface Paint {
  kind: "fill" | "stroke";
  /** moveTo / lineTo 的 [指令, x, y] */
  points: Array<[string, number, number]>;
  closed: boolean;
  arcCount: number;
  /** fill / stroke 当时生效的 lineWidth */
  lineWidth: number;
}

/**
 * 按顺序收集每次 fill / stroke 时的当前路径。
 * 普通柱子的 fill 与 stroke 共用一条路径（中间没有 beginPath），所以 fill 之后不能丢弃路径。
 */
function collectPaints(ctx: any): Paint[] {
  const paints: Paint[] = [];
  let current: Omit<Paint, "kind" | "lineWidth"> | null = null;
  let lineWidth = Number.NaN;
  const snapshot = (kind: "fill" | "stroke"): Paint => ({
    kind,
    points: current.points.slice(),
    closed: current.closed,
    arcCount: current.arcCount,
    lineWidth,
  });
  (ctx.__ops as any[]).forEach((op) => {
    if (op.kind === "prop" && op.name === "lineWidth") {
      lineWidth = op.value;
    }
    if (op.kind !== "method") {
      return;
    }
    if (op.name === "beginPath") {
      current = { points: [], closed: false, arcCount: 0 };
    }
    if (!current) {
      return;
    }
    if (op.name === "moveTo" || op.name === "lineTo") {
      current.points.push([op.name, round(op.args[0]), round(op.args[1])]);
    } else if (op.name === "closePath") {
      current.closed = true;
    } else if (op.name === "arc") {
      current.arcCount += 1;
    } else if (op.name === "fill") {
      paints.push(snapshot("fill"));
    } else if (op.name === "stroke") {
      paints.push(snapshot("stroke"));
      current = null;
    }
  });
  return paints;
}

/** 取柱子四条边的坐标（描边路径要用） */
function sidesOf(bar: any, index: number) {
  const { x, y, width, height } = getRects(bar)[index];
  return { left: x, right: round(x + width), top: y, bottom: round(y + height) };
}

describe("ChartBar 横向条形图避让纵轴轴线", () => {
  test("紧贴轴线的柱子：起点让到轴线右边缘，宽度相应缩短，并跳过左侧描边", () => {
    const rects = getRects(
      createBar({ values: [10, 30, 60], trueValues: [10, 20, 30] }, createHorizontalCoordinate())
    );
    // 数值 0 ~ 10 原本占 [100, 150]，让位后 [101, 150]
    expect(rects[0]).toMatchObject({ x: TRIMMED_X, width: 49, hideLeftBorder: true });
    // 后续堆叠段不贴轴线，不受影响
    expect(rects[1]).toMatchObject({ x: 150, width: 100, hideLeftBorder: false });
    expect(rects[2]).toMatchObject({ x: 250, width: 150, hideLeftBorder: false });
  });

  test("轴线不展示时不裁剪", () => {
    const rects = getRects(
      createBar({ values: [10], trueValues: [10] }, createHorizontalCoordinate({ axisLine: { show: false } }))
    );
    expect(rects[0]).toMatchObject({ x: 100, width: 50, hideLeftBorder: false });
  });

  test("纵轴整体 show: false 时没有轴线可避让，不裁剪", () => {
    const rects = getRects(
      createBar({ values: [10], trueValues: [10] }, createHorizontalCoordinate({ show: false, axisLine: { show: true } }))
    );
    expect(rects[0]).toMatchObject({ x: 100, width: 50, hideLeftBorder: false });
  });

  test("按轴线实际宽度避让：宽度 2 时轴线占 [99.5, 101.5]", () => {
    const rects = getRects(
      createBar({ values: [10], trueValues: [10] }, createHorizontalCoordinate({ axisLine: { lineStyle: { width: 2 } } }))
    );
    expect(rects[0]).toMatchObject({ x: 101.5, width: 48.5, hideLeftBorder: true });
  });

  test("描边外扩触到轴线时同样对齐到轴线右边缘", () => {
    const rects = getRects(
      // 第一段 [100, 101.25]，第二段 [101.25, 150]：填充不压轴线，但 1px 描边从 100.75 起画
      createBar({ values: [0.25, 10], trueValues: [0.25, 9.75] }, createHorizontalCoordinate())
    );
    expect(rects[0]).toMatchObject({ x: TRIMMED_X, width: 0.25, hideLeftBorder: true });
    expect(rects[1]).toMatchObject({ x: TRIMMED_X, width: 49, hideLeftBorder: true });
  });

  test("负值柱：只有延伸到轴线的一端被让开，不会被压扁", () => {
    const rects = getRects(
      // 数值轴 -100 ~ 100：-100 占 [100, 350]，-50 占 [225, 350]，30 占 [350, 425]
      createBar(
        { values: [-100, -50, 30], trueValues: [-100, -50, 30], min: -100, max: 100 },
        createHorizontalCoordinate({}, ORIGIN.x, -100, 100)
      )
    );
    expect(rects[0]).toMatchObject({ x: TRIMMED_X, width: 249, hideLeftBorder: true });
    expect(rects[1]).toMatchObject({ x: 225, width: 125, hideLeftBorder: false });
    expect(rects[2]).toMatchObject({ x: 350, width: 75, hideLeftBorder: false });
  });

  test("数值极小的柱子：保留非零宽度，绘制时由最小尺寸兜底", () => {
    const bar = createBar({ values: [0.05], trueValues: [0.05] }, createHorizontalCoordinate());
    expect(getRects(bar)[0]).toMatchObject({ x: TRIMMED_X, width: 0.001, hideLeftBorder: true });

    const ctx = createRecordingCtx();
    bar.drawBars(ctx, bar.pointInfoList);
    // barMinHeight 为 2：画成 2px 宽
    const [, stroke] = collectPaints(ctx);
    expect(stroke.points.map(([, x]) => x)).toEqual([101, 103, 103, 101]);
  });

  test("轴线在绘图区右侧（第二纵轴）时不裁剪", () => {
    const rects = getRects(
      createBar({ values: [10], trueValues: [10] }, createHorizontalCoordinate({}, ORIGIN.x + X_AXIS_LENGTH))
    );
    expect(rects[0]).toMatchObject({ x: 100, width: 50, hideLeftBorder: false });
  });
});

describe("ChartBar 柱状图避让横轴轴线", () => {
  /** 横轴轴线宽 1，绘制时带 0.5 像素对齐平移，实际占 [300, 301]，即绘图区下边缘之外的第一行像素 */
  const AXIS_LINE_TOP = 300;

  test("紧贴轴线的柱子：跳过下侧描边，矩形位置不变", () => {
    const option = { values: [10, 30, 60], trueValues: [10, 20, 30] };
    const shown = getRects(createBar(option, createColumnCoordinate(), "category"));
    const hidden = getRects(createBar(option, createColumnCoordinate({ axisLine: { show: false } }), "category"));
    // 柱子填充本来就止于轴线上边缘，只有底部描边的下半压在轴线上，所以矩形不动
    expect(shown.map(({ hideBottomBorder, ...rect }) => rect)).toEqual(
      hidden.map(({ hideBottomBorder, ...rect }) => rect)
    );
    expect(shown.map((rect) => rect.hideBottomBorder)).toEqual([true, false, false]);
    expect(hidden.every((rect) => rect.hideBottomBorder === false)).toBe(true);
    expect(shown.every((rect) => rect.hideLeftBorder === false)).toBe(true);
  });

  test("按轴线实际宽度避让：宽度 2 时轴线占 [299.5, 301.5]，下边缘让到 299.5", () => {
    const rects = getRects(
      createBar({ values: [10], trueValues: [10] }, createColumnCoordinate({ axisLine: { lineStyle: { width: 2 } } }), "category")
    );
    // 数值 0 ~ 10 原本占 y ∈ [270, 300]
    expect(rects[0]).toMatchObject({ y: 270, height: 29.5, hideBottomBorder: true });
  });

  test("描边外扩触到轴线时同样对齐到轴线上边缘", () => {
    const rects = getRects(
      // 数值轴 0 ~ 300 即 1px / 单位：第一段占 [299.75, 300]，第二段占 [290, 299.75]，
      // 第二段填充不压轴线，但 1px 描边画到 300.25
      createBar({ values: [0.25, 10], trueValues: [0.25, 9.75] }, createColumnCoordinate({}, ORIGIN.y, 0, 300), "category")
    );
    expect(rects[0]).toMatchObject({ y: 299.75, height: 0.25, hideBottomBorder: true });
    expect(rects[1]).toMatchObject({ y: 290, height: 10, hideBottomBorder: true });
  });

  test("负值柱：只有延伸到轴线的那一段跳过底部描边，不会被压扁", () => {
    const rects = getRects(
      // 数值轴 -100 ~ 100 即 1.5px / 单位：0 在 y = 150，-100 占 [150, 300]，-50 占 [150, 225]，30 占 [105, 150]
      createBar(
        { values: [-100, -50, 30], trueValues: [-100, -50, 30] },
        createColumnCoordinate({}, ORIGIN.y, -100, 100),
        "category"
      )
    );
    expect(rects[0]).toMatchObject({ y: 150, height: 150, hideBottomBorder: true });
    expect(rects[1]).toMatchObject({ y: 150, height: 75, hideBottomBorder: false });
    expect(rects[2]).toMatchObject({ y: 105, height: 45, hideBottomBorder: false });
  });

  test("数值极小的柱子：保留原始高度", () => {
    const rects = getRects(createBar({ values: [0.05], trueValues: [0.05] }, createColumnCoordinate(), "category"));
    expect(rects[0]).toMatchObject({ y: 299.85, height: 0.15, hideBottomBorder: true });
  });

  test.each([
    ["横轴整体 show: false", { show: false, axisLine: { show: true } }],
    ["轴线不展示", { axisLine: { show: false } }],
  ] as Array<[string, any]>)("%s 时不避让", (_label, xAxis) => {
    const rects = getRects(createBar({ values: [10], trueValues: [10] }, createColumnCoordinate(xAxis), "category"));
    expect(rects[0]).toMatchObject({ y: 270, height: 30, hideBottomBorder: false });
  });

  test("轴线在绘图区上方（第二横轴）时不避让", () => {
    const rects = getRects(createBar({ values: [10], trueValues: [10] }, createColumnCoordinate({}, 0), "category"));
    expect(rects[0]).toMatchObject({ y: 270, height: 30, hideBottomBorder: false });
  });

  test("数值极小的柱子：最小尺寸兜底的柱子从下边缘向上生长，不盖住轴线", () => {
    const bar = createBar({ values: [0.05], trueValues: [0.05] }, createColumnCoordinate(), "category");
    const ctx = createRecordingCtx();
    bar.drawBars(ctx, bar.pointInfoList);

    // 原始高度只有 0.15px，barMinHeight 为 2：画成 2px 高，底边固定在轴线上边缘
    const [fill, stroke] = collectPaints(ctx);
    const { left, right } = sidesOf(bar, 0);
    expect(fill.points.map(([, , y]) => y)).toEqual([AXIS_LINE_TOP - 2, AXIS_LINE_TOP - 2, AXIS_LINE_TOP, AXIS_LINE_TOP, AXIS_LINE_TOP - 2]);
    expect(stroke.points).toEqual([
      ["moveTo", left, AXIS_LINE_TOP],
      ["lineTo", left, AXIS_LINE_TOP - 2],
      ["lineTo", right, AXIS_LINE_TOP - 2],
      ["lineTo", right, AXIS_LINE_TOP],
    ]);
  });
});

describe("ChartBar.drawBars 描边（横向条形图）", () => {
  test("跳过左侧描边的柱子：填充路径不变，只描上、右、下三边", () => {
    const bar = createBar({ values: [10, 30, 60], trueValues: [10, 20, 30] }, createHorizontalCoordinate());
    const ctx = createRecordingCtx();
    bar.drawBars(ctx, bar.pointInfoList);

    const paints = collectPaints(ctx);
    expect(paints.map((paint) => paint.kind)).toEqual(["fill", "stroke", "fill", "stroke", "fill", "stroke"]);

    const { top, bottom } = sidesOf(bar, 0);
    // 填充：仍是 [101, 150] 的完整矩形
    expect(paints[0].closed).toBe(true);
    expect(paints[0].points.map(([, x]) => x)).toEqual([101, 150, 150, 101, 101]);
    // 描边：开放路径，没有左边
    expect(paints[1]).toMatchObject({ closed: false, arcCount: 0 });
    expect(paints[1].points).toEqual([
      ["moveTo", 101, top],
      ["lineTo", 150, top],
      ["lineTo", 150, bottom],
      ["lineTo", 101, bottom],
    ]);
    // 供 tooltip / label 使用的 rectList 同步为让位后的矩形
    expect(bar.getRectList()[0]).toMatchObject({ x: 101, width: 49 });
  });

  test("普通柱子仍按完整矩形描边", () => {
    const bar = createBar({ values: [10, 30, 60], trueValues: [10, 20, 30] }, createHorizontalCoordinate());
    const ctx = createRecordingCtx();
    bar.drawBars(ctx, bar.pointInfoList);

    const paints = collectPaints(ctx);
    const { top, bottom } = sidesOf(bar, 1);
    expect(paints[3]).toMatchObject({ kind: "stroke", closed: true });
    expect(paints[3].points).toEqual([
      ["moveTo", 150, top],
      ["lineTo", 250, top],
      ["lineTo", 250, bottom],
      ["lineTo", 150, bottom],
      ["lineTo", 150, top],
    ]);
  });

  test("动画过程中三边描边随柱宽缩放，起点固定在让位后的位置", () => {
    const bar = createBar({ values: [10], trueValues: [10] }, createHorizontalCoordinate());
    // drawPercent 由动画回调写入，这里直接模拟动画进行到一半
    bar.drawPercent = 0.5;
    const ctx = createRecordingCtx();
    bar.drawBars(ctx, bar.pointInfoList);

    const paints = collectPaints(ctx);
    const { top, bottom } = sidesOf(bar, 0);
    expect(paints[0].points.map(([, x]) => x)).toEqual([101, 125.5, 125.5, 101, 101]);
    expect(paints[1].points).toEqual([
      ["moveTo", 101, top],
      ["lineTo", 125.5, top],
      ["lineTo", 125.5, bottom],
      ["lineTo", 101, bottom],
    ]);
  });
});

describe("ChartBar.drawBars 描边（柱状图）", () => {
  test("跳过下侧描边的柱子：填充路径不变，只描左、上、右三边", () => {
    const bar = createBar({ values: [10, 30, 60], trueValues: [10, 20, 30] }, createColumnCoordinate(), "category");
    const ctx = createRecordingCtx();
    bar.drawBars(ctx, bar.pointInfoList);

    const paints = collectPaints(ctx);
    expect(paints.map((paint) => paint.kind)).toEqual(["fill", "stroke", "fill", "stroke", "fill", "stroke"]);

    const { left, right, top, bottom } = sidesOf(bar, 0);
    // 填充：仍是完整矩形，底边落在轴线上边缘
    expect(bottom).toBe(300);
    expect(paints[0]).toMatchObject({ closed: true });
    expect(paints[0].points).toEqual([
      ["moveTo", left, top],
      ["lineTo", right, top],
      ["lineTo", right, bottom],
      ["lineTo", left, bottom],
      ["lineTo", left, top],
    ]);
    // 描边：开放路径，没有底边
    expect(paints[1]).toMatchObject({ closed: false, arcCount: 0 });
    expect(paints[1].points).toEqual([
      ["moveTo", left, bottom],
      ["lineTo", left, top],
      ["lineTo", right, top],
      ["lineTo", right, bottom],
    ]);
    // 第二段不贴轴线，仍是完整矩形描边
    expect(paints[3]).toMatchObject({ kind: "stroke", closed: true, arcCount: 4 });
  });

  test("动画过程中三边描边随柱高缩放，底边固定在轴线上边缘", () => {
    const bar = createBar({ values: [10], trueValues: [10] }, createColumnCoordinate(), "category");
    // drawPercent 由动画回调写入，这里直接模拟动画进行到一半
    bar.drawPercent = 0.5;
    const ctx = createRecordingCtx();
    bar.drawBars(ctx, bar.pointInfoList);

    const paints = collectPaints(ctx);
    const { left, right } = sidesOf(bar, 0);
    // 原始占 y ∈ [270, 300]
    expect(paints[0].points.map(([, , y]) => y)).toEqual([285, 285, 300, 300, 285]);
    expect(paints[1].points).toEqual([
      ["moveTo", left, 300],
      ["lineTo", left, 285],
      ["lineTo", right, 285],
      ["lineTo", right, 300],
    ]);
  });
});

describe("ChartBar 边框宽度（series.itemStyle.barBorderWidth）", () => {
  const strokesOf = (bar: any) => collectPaints(drawBar(bar)).filter((paint) => paint.kind === "stroke");

  test("未配置时默认宽度为 1", () => {
    const bar = createBar({ values: [10], trueValues: [10] }, createHorizontalCoordinate(), "value", null);
    expect(strokesOf(bar).map((paint) => paint.lineWidth)).toEqual([1]);
  });

  test("按配置的宽度描边", () => {
    const bar = createBar({ values: [10], trueValues: [10] }, createHorizontalCoordinate(), "value", 2);
    expect(strokesOf(bar).map((paint) => paint.lineWidth)).toEqual([2]);
  });

  test.each([
    ["非数字字符串", "abc"],
    ["负数", -1],
    ["Infinity", Infinity],
  ] as Array<[string, any]>)("%s 回退为默认宽度", (_label, borderWidth) => {
    const bar = createBar({ values: [10], trueValues: [10] }, createHorizontalCoordinate(), "value", borderWidth);
    expect(strokesOf(bar).map((paint) => paint.lineWidth)).toEqual([1]);
  });

  test("0 表示不描边，填充不变", () => {
    const bar = createBar({ values: [10], trueValues: [10] }, createHorizontalCoordinate(), "value", 0);
    const paints = collectPaints(drawBar(bar));
    expect(paints.map((paint) => paint.kind)).toEqual(["fill"]);
    expect(paints[0].points.map(([, x]) => x)).toEqual([101, 150, 150, 101, 101]);
  });

  test("宽度为 0 时横向条形图仍让出轴线：填充本身就压在轴线上", () => {
    const rects = getRects(createBar({ values: [10], trueValues: [10] }, createHorizontalCoordinate(), "value", 0));
    expect(rects[0]).toMatchObject({ x: TRIMMED_X, width: 49, hideLeftBorder: true });
  });

  test("避让范围随描边宽度变化（横向条形图）", () => {
    // 第二段从 x = 102.4 起画：默认描边从 101.9 起画，碰不到 [100, 101] 的轴线；3px 描边从 100.9 起画，压到轴线
    const option = { values: [0.48, 10], trueValues: [0.48, 9.52] };
    const byDefault = getRects(createBar(option, createHorizontalCoordinate(), "value", null))[1];
    const withWideBorder = getRects(createBar(option, createHorizontalCoordinate(), "value", 3))[1];
    expect(byDefault).toMatchObject({ x: 102.4, hideLeftBorder: false });
    expect(withWideBorder).toMatchObject({ x: TRIMMED_X, hideLeftBorder: true });
  });

  test("避让范围随描边宽度变化（柱状图）", () => {
    // 默认描边画到 y = 300.5，压到 [300, 301] 的轴线；宽度为 0 时填充止于 300，碰不到轴线
    const option = { values: [10], trueValues: [10] };
    const withBorder = getRects(createBar(option, createColumnCoordinate(), "category", null))[0];
    const withoutBorder = getRects(createBar(option, createColumnCoordinate(), "category", 0))[0];
    expect(withBorder).toMatchObject({ y: 270, height: 30, hideBottomBorder: true });
    expect(withoutBorder).toEqual({ ...withBorder, hideBottomBorder: false });
  });
});

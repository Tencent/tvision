import { describe, expect, test } from "vitest";
import VerticalCategoryAxis from "../verticalCategoryAxis";
import HorizontalValueAxis from "../horizontalValueAxis";

type Point = { x: number; y: number };

interface RecordedOp {
  kind: "method" | "prop";
  name: string;
  args?: any[];
  value?: any;
}

/**
 * 只记录调用、不依赖真实 canvas 的 ctx
 */
function createRecordingCtx() {
  const ops: RecordedOp[] = [];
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

/**
 * 每次 stroke 对应的路径：按顺序记录 moveTo / lineTo 的坐标，
 * 以及 stroke 当时生效的 lineWidth（drawLines 在 moveTo / lineTo 之后才设置线宽）
 */
function collectStrokes(ctx: any) {
  const strokes: Array<{ points: Array<[string, number[]]>; lineWidth: number }> = [];
  let current: { points: Array<[string, number[]]> } | null = null;
  let lineWidth = Number.NaN;
  (ctx.__ops as RecordedOp[]).forEach((op) => {
    if (op.kind === "prop" && op.name === "lineWidth") {
      lineWidth = op.value;
    }
    if (op.kind !== "method") {
      return;
    }
    if (op.name === "beginPath") {
      current = { points: [] };
    }
    if (!current) {
      return;
    }
    if (op.name === "moveTo" || op.name === "lineTo") {
      current.points.push([op.name, op.args as number[]]);
    } else if (op.name === "stroke") {
      strokes.push({ points: current.points, lineWidth });
      current = null;
    }
  });
  return strokes;
}

/** 纵轴：轴线在 x = 100，自下而上 */
function createVerticalAxis(axisParam: any, stickLines: Array<[Point, Point]>) {
  const axis = new VerticalCategoryAxis();
  axis.setAxisParam({ splitLine: { show: false }, axisLabel: { show: false }, ...axisParam });
  axis.setStart({ x: 100, y: 300 });
  axis.setEnd({ x: 100, y: 0 });
  axis.stickLines = stickLines as any;
  return axis;
}

/** 横轴：轴线在 y = 300，自左向右 */
function createHorizontalAxis(axisParam: any, stickLines: Array<[Point, Point]>) {
  const axis = new HorizontalValueAxis();
  axis.setAxisParam({ splitLine: { show: false }, axisLabel: { show: false }, ...axisParam });
  axis.setStart({ x: 100, y: 300 });
  axis.setEnd({ x: 600, y: 300 });
  axis.stickLines = stickLines as any;
  return axis;
}

function draw(axis: any) {
  const ctx = createRecordingCtx();
  axis.draw(ctx);
  return collectStrokes(ctx);
}

describe("AbstractAxis.draw 刻度线避让轴线", () => {
  test.each([
    [
      "朝左（左侧纵轴，朝外）",
      createVerticalAxis,
      [{ x: 100, y: 50.5 }, { x: 95, y: 50.5 }],
      [
        ["moveTo", [99.5, 50.5]],
        ["lineTo", [94.5, 50.5]],
      ],
    ],
    [
      "朝右（刻度朝内 / 右侧纵轴）",
      createVerticalAxis,
      [{ x: 100, y: 50.5 }, { x: 105, y: 50.5 }],
      [
        ["moveTo", [100.5, 50.5]],
        ["lineTo", [105.5, 50.5]],
      ],
    ],
    [
      "朝下（底部横轴）",
      createHorizontalAxis,
      [{ x: 120, y: 300 }, { x: 120, y: 305 }],
      [
        ["moveTo", [120, 300.5]],
        ["lineTo", [120, 305.5]],
      ],
    ],
    [
      "朝上（顶部横轴）",
      createHorizontalAxis,
      [{ x: 120, y: 300 }, { x: 120, y: 295 }],
      [
        ["moveTo", [120, 299.5]],
        ["lineTo", [120, 294.5]],
      ],
    ],
  ] as Array<[string, typeof createVerticalAxis, [Point, Point], Array<[string, number[]]>]>)(
    "刻度线%s：沿自身方向外移半个轴线宽度，长度不变",
    (_label, createAxis, tick, expectedPoints) => {
      // 默认轴线宽 1：偏移 0.5
      const strokes = draw(createAxis({ axisLine: { lineStyle: { color: "rgba(0, 0, 0, 0.3)", width: 1 } } }, [tick]));
      expect(strokes[0].points).toEqual(expectedPoints);
      expect(strokes[0].lineWidth).toBe(1);
    }
  );

  test("轴线宽度为 2 时外移 1，轴线自身起止点不变、按宽度 2 绘制", () => {
    const strokes = draw(
      createVerticalAxis(
        { axisLine: { lineStyle: { color: "rgba(0, 0, 0, 0.3)", width: 2 } } },
        [
          [
            { x: 100, y: 50.5 },
            { x: 95, y: 50.5 },
          ],
        ]
      )
    );
    expect(strokes[0].points).toEqual([
      ["moveTo", [99, 50.5]],
      ["lineTo", [94, 50.5]],
    ]);
    expect(strokes[1]).toEqual({
      points: [
        ["moveTo", [100, 300]],
        ["lineTo", [100, 0]],
      ],
      lineWidth: 2,
    });
  });

  test("轴线宽度写成数字字符串时按数值处理", () => {
    const strokes = draw(
      createVerticalAxis(
        { axisLine: { lineStyle: { width: "2" } } },
        [
          [
            { x: 100, y: 50.5 },
            { x: 95, y: 50.5 },
          ],
        ]
      )
    );
    expect(strokes[0].points).toEqual([
      ["moveTo", [99, 50.5]],
      ["lineTo", [94, 50.5]],
    ]);
  });

  test("轴线不展示：刻度线位置不变，也不绘制轴线", () => {
    const strokes = draw(
      createVerticalAxis({ axisLine: { show: false } }, [
        [
          { x: 100, y: 50.5 },
          { x: 95, y: 50.5 },
        ],
      ])
    );
    expect(strokes).toHaveLength(1);
    expect(strokes[0].points).toEqual([
      ["moveTo", [100, 50.5]],
      ["lineTo", [95, 50.5]],
    ]);
  });

  test("轴整体不展示：不绘制任何线条", () => {
    expect(
      draw(
        createVerticalAxis({ show: false }, [
          [
            { x: 100, y: 50.5 },
            { x: 95, y: 50.5 },
          ],
        ])
      )
    ).toHaveLength(0);
  });

  test("刻度跟随对应 label 的可见性，隐藏的刻度不绘制", () => {
    const axis = createVerticalAxis({}, [
      [
        { x: 100, y: 50.5 },
        { x: 95, y: 50.5 },
      ],
      [
        { x: 100, y: 100.5 },
        { x: 95, y: 100.5 },
      ],
    ]);
    axis.tickRenders = [{ isVisible: () => true }, { isVisible: () => false }];
    // 第一条刻度 + 轴线
    const strokes = draw(axis);
    expect(strokes).toHaveLength(2);
    expect(strokes[0].points).toEqual([
      ["moveTo", [99.5, 50.5]],
      ["lineTo", [94.5, 50.5]],
    ]);
  });
});

describe("AbstractAxis.isShowAxisLine", () => {
  test.each([
    ["未配置时默认展示", {}, true],
    ["axisLine.show 为 false 时不展示", { axisLine: { show: false } }, false],
    ["轴整体 show 为 false 时，即使 axisLine.show 为 true 也不展示", { show: false, axisLine: { show: true } }, false],
  ] as Array<[string, any, boolean]>)("%s", (_label, axisParam, expected) => {
    expect(createVerticalAxis(axisParam, []).isShowAxisLine()).toBe(expected);
  });
});

describe("AbstractAxis.getAxisLineWidth", () => {
  test.each([
    ["未配置时为 1", {}, 1],
    ["数字", { axisLine: { lineStyle: { width: 2 } } }, 2],
    ["数字字符串", { axisLine: { lineStyle: { width: "2" } } }, 2],
    ["非法值回退为 1", { axisLine: { lineStyle: { width: "abc" } } }, 1],
  ] as Array<[string, any, number]>)("%s", (_label, axisParam, expected) => {
    expect(createVerticalAxis(axisParam, []).getAxisLineWidth()).toBe(expected);
  });
});

describe("AbstractAxis.getAxisLineRange", () => {
  test("竖直轴线：返回 x 方向上的绘制范围，含 0.5 像素对齐平移", () => {
    // 轴线在 x = 100、宽 1，实际占 [100, 101]
    expect(createVerticalAxis({}, []).getAxisLineRange()).toEqual({ min: 100, max: 101 });
  });

  test("水平轴线：返回 y 方向上的绘制范围", () => {
    // 轴线在 y = 300、宽 1，实际占 [300, 301]
    expect(createHorizontalAxis({}, []).getAxisLineRange()).toEqual({ min: 300, max: 301 });
  });

  test("按轴线实际宽度计算", () => {
    expect(createVerticalAxis({ axisLine: { lineStyle: { width: 2 } } }, []).getAxisLineRange()).toEqual({
      min: 99.5,
      max: 101.5,
    });
  });

  test.each([
    ["轴线不展示", { axisLine: { show: false } }],
    ["轴整体不展示", { show: false }],
  ] as Array<[string, any]>)("%s时返回 null", (_label, axisParam) => {
    expect(createVerticalAxis(axisParam, []).getAxisLineRange()).toBeNull();
  });
});

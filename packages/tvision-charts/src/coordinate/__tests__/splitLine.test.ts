import { describe, expect, test } from "vitest";
import { Coordinate } from "../coordinate";
import HorizontalValueAxis from "../horizontalValueAxis";
import HorizontalCategoryAxis from "../horizontalCategoryAxis";
import VerticalValueAxis from "../verticalValueAxis";
import VerticalCategoryAxis from "../verticalCategoryAxis";

type Point = { x: number; y: number };
type Segment = [Point, Point];

/** 绘图区：x ∈ [100, 600]，y ∈ [0, 300] */
const PLOT = { left: 100, right: 600, top: 0, bottom: 300 };

const vertical = (x: number): Segment => [{ x, y: PLOT.bottom }, { x, y: PLOT.top }];
const horizontal = (y: number): Segment => [{ x: PLOT.left, y }, { x: PLOT.right, y }];

/**
 * 记录每次 stroke 的线段端点（moveTo → lineTo），不依赖真实 canvas
 */
function recordStrokes(draw: (ctx: any) => void) {
  const segments: Segment[] = [];
  let start: Point | null = null;
  const ctx: any = new Proxy({} as any, {
    get(_target, prop: string) {
      if (prop === "lineDashOffset") {
        return 0;
      }
      return (...args: number[]) => {
        if (prop === "moveTo") {
          start = { x: args[0], y: args[1] };
        } else if (prop === "lineTo" && start) {
          segments.push([start, { x: args[0], y: args[1] }]);
        }
      };
    },
    set() {
      return true;
    },
  });
  draw(ctx);
  return segments;
}

function setupAxis(
  axis: any,
  param: { start: Point; end: Point; axisParam?: any; splitLines?: Segment[] }
) {
  axis.setAxisParam({ axisLabel: { show: false }, axisTick: { show: false }, ...param.axisParam });
  axis.setStart(param.start);
  axis.setEnd(param.end);
  axis.splitLines = param.splitLines || [];
  return axis;
}

function createCoordinate(verticalAxis: any, horizontalAxis: any) {
  const coordinate = new Coordinate();
  coordinate.setVerticalAxisArray([verticalAxis]);
  coordinate.setHorizontalAxisArray([horizontalAxis]);
  return coordinate;
}

/**
 * 横向条形图的坐标系：纵轴（类目轴）轴线在绘图区左边缘，横轴（数值轴）不画轴线、只有分隔线。
 * 数值轴最左侧的分隔线正好落在纵轴轴线上。
 */
function createHorizontalBarCoordinate(
  yAxisParam: any = {},
  splitLineParam: any = {},
  splitXs = [PLOT.left, 200, 300]
) {
  return createCoordinate(
    setupAxis(new VerticalCategoryAxis(), {
      start: { x: PLOT.left, y: PLOT.bottom },
      end: { x: PLOT.left, y: PLOT.top },
      axisParam: yAxisParam,
    }),
    setupAxis(new HorizontalValueAxis(), {
      start: { x: PLOT.left, y: PLOT.bottom },
      end: { x: PLOT.right, y: PLOT.bottom },
      axisParam: { axisLine: { show: false }, splitLine: { show: true, ...splitLineParam } },
      splitLines: splitXs.map(vertical),
    })
  );
}

/**
 * 柱状图的坐标系：横轴（类目轴）轴线在绘图区底边，纵轴（数值轴）不画轴线、只有分隔线。
 * 数值轴最下方的分隔线正好落在横轴轴线上。
 */
function createColumnCoordinate(xAxisParam: any = {}, splitYs = [100, 200, PLOT.bottom]) {
  return createCoordinate(
    setupAxis(new VerticalValueAxis(), {
      start: { x: PLOT.left, y: PLOT.bottom },
      end: { x: PLOT.left, y: PLOT.top },
      axisParam: { axisLine: { show: false } },
      splitLines: splitYs.map(horizontal),
    }),
    setupAxis(new HorizontalCategoryAxis(), {
      start: { x: PLOT.left, y: PLOT.bottom },
      end: { x: PLOT.right, y: PLOT.bottom },
      axisParam: xAxisParam,
    })
  );
}

describe("Coordinate.draw 与可见轴线重合的分隔线", () => {
  test("横向条形图：数值轴最左侧的分隔线与纵轴轴线重合，只画轴线", () => {
    const segments = recordStrokes((ctx) => createHorizontalBarCoordinate().draw(ctx));
    expect(segments).toEqual([vertical(PLOT.left), vertical(200), vertical(300)]);
  });

  test("柱状图：数值轴最下方的分隔线与横轴轴线重合，只画轴线", () => {
    const segments = recordStrokes((ctx) => createColumnCoordinate().draw(ctx));
    // 纵轴先画：两条分隔线；横轴后画：轴线
    expect(segments).toEqual([horizontal(100), horizontal(200), horizontal(PLOT.bottom)]);
  });

  test.each([
    ["轴线不展示", { axisLine: { show: false } }],
    ["轴整体不展示", { show: false }],
  ] as Array<[string, any]>)("纵轴%s时没有轴线可覆盖，分隔线照常绘制", (_label, yAxisParam) => {
    const segments = recordStrokes((ctx) => createHorizontalBarCoordinate(yAxisParam).draw(ctx));
    expect(segments).toEqual([vertical(PLOT.left), vertical(200), vertical(300)]);
  });

  test("分隔线比轴线宽时没有被完全覆盖，照常绘制", () => {
    // 3px 分隔线占 [99.5, 102.5]，1px 轴线只占 [100, 101]
    const segments = recordStrokes((ctx) =>
      createHorizontalBarCoordinate({}, { lineStyle: { width: 3 } }, [PLOT.left, 200]).draw(ctx)
    );
    // x = 100 处画了两条：轴线 + 没被完全覆盖的分隔线
    expect(segments).toEqual([vertical(PLOT.left), vertical(PLOT.left), vertical(200)]);
  });

  test("轴线比分隔线宽时完全覆盖，分隔线不画", () => {
    // 2px 轴线占 [99.5, 101.5]，盖住 1px 分隔线的 [100, 101]
    const segments = recordStrokes((ctx) =>
      createHorizontalBarCoordinate({ axisLine: { lineStyle: { width: 2 } } }, {}, [PLOT.left, 200]).draw(ctx)
    );
    expect(segments).toEqual([vertical(PLOT.left), vertical(200)]);
  });

  test("只跳过被覆盖的那一条，紧挨着但没被完全覆盖的分隔线照常绘制", () => {
    // x = 100.75 的分隔线占 [100.75, 101.75]，伸出轴线 [100, 101] 之外
    const segments = recordStrokes((ctx) => createHorizontalBarCoordinate({}, {}, [PLOT.left, 100.75, 200]).draw(ctx));
    expect(segments).toEqual([vertical(PLOT.left), vertical(100.75), vertical(200)]);
  });
});

// @vitest-environment jsdom
import { describe, expect, test } from "vitest";
import { cartesian, drawing } from "../../../coordinate/__tests__/cartesian";
import ChartBar from "../chartBar";

interface Options {
  axis?: object;
  opposite?: boolean;
  min?: number;
  border?: number | string;
  values?: number[];
  data?: number[];
  progress?: number;
  gradient?: "none" | "bar" | "inside";
}

function render(horizontal: boolean, options: Options = {}) {
  const { axis, opposite, min, border, values = [10], data = values, progress = 1 } = options;
  const { coordinate } = cartesian(horizontal, axis, min, opposite);
  const manager = { getFromOption: (path: string) => path === "series" ? [{ barGap: 2 }] : undefined };
  const bar: any = new ChartBar(manager as any, { data }, { dispatchPropertyChangeEvent() {} } as any);
  bar.setChart({ coordinateControl: { coordinate } });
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
  if (border !== undefined) bar.setBorderWidth(border);
  if (options.gradient) {
    bar.setThresholds({
      mode: "absolute", decal: false,
      gradientMode: options.gradient,
      steps: [{ value: -Infinity, color: "#000000" }, { value: 5, color: "#ff0000" }],
    });
  }
  bar.calculatePointInfo();
  bar.drawPercent = progress;
  const { ctx, fills, strokes, clips } = drawing();
  bar.draw(ctx);
  const rects = bar.pointInfoList.map(p => p.getAdditionalDataByKey("barRect"));
  expect(bar.getRectList()).toEqual(rects.filter(r => r?.width && r.height));
  const bounds = fills.map(({ points }) => {
    const coords = points.map(p => p[horizontal ? 0 : 1]);
    const [min, max] = [Math.min(...coords), Math.max(...coords)];
    if (!clips.length) return [min, max];
    return horizontal ? [Math.max(min, clips[0][0][0]), max] : [min, Math.min(max, clips[0][1][1])];
  });
  return { rects, bounds, strokes, clips };
}

describe.each([
  { name: "条形图", horizontal: true, edge: 101, full: [101, 150], half: [101, 125.5], original: [100, 150] },
  { name: "柱状图", horizontal: false, edge: 300, full: [270, 300], half: [285, 300], original: [270, 300] },
])("$name", ({ horizontal, edge, full, half, original }) => {
  test("整组柱子在动画与静止时共用轴线内沿", () => {
    for (const progress of [0.5, 1]) {
      const { bounds, strokes, clips } = render(horizontal, { progress, values: [10, 0.05] });
      expect(bounds[0]).toEqual(progress === 1 ? full : half);
      expect(strokes[0].width).toBe(1);
      expect(clips).toHaveLength(1);
      expect(horizontal ? clips[0][0][0] : clips[0][1][1]).toBe(edge);
    }
  });

  test("轴隐藏、轴线隐藏或轴在对侧时保留完整矩形", () => {
    for (const options of [{ axis: { show: false } }, { axis: { axisLine: { show: false } } }, { opposite: true }]) {
      const { bounds, clips } = render(horizontal, options);
      expect(bounds[0]).toEqual(original);
      expect(clips).toHaveLength(0);
    }
  });

  test("极小值从轴线内沿向绘图区延伸，填充与命中区域一致", () => {
    for (const width of [1, 2]) {
      for (const border of [0, 1]) {
        const axis = { axisLine: { lineStyle: { width } } };
        const { rects: [r], bounds, strokes } = render(horizontal, { axis, border, values: [0.05] });
        const start = horizontal ? 100.5 + width / 2 : 300.5 - width / 2 - 2;
        expect(bounds[0]).toEqual([start, start + 2]);
        expect(horizontal ? [r.x, r.width] : [r.y, r.height]).toEqual([start, 2]);
        expect(strokes).toHaveLength(border);
      }
    }
  });

  test("数值轴范围外的柱段不产生可见或可命中的最小柱", () => {
    const { rects, bounds } = render(horizontal, { min: 5, values: [0, 2, 10] });
    expect(bounds).toHaveLength(1);
    expect(rects.slice(0, 2).some(Boolean)).toBe(false);
  });

  test("正负值共存时只裁剪抵达轴线的柱段", () => {
    const { bounds } = render(horizontal, { min: -100, values: [-100, -50, 30] });
    expect(bounds).toEqual(horizontal ? [[101, 350], [225, 350], [350, 425]] : [[150, 300], [150, 225], [105, 150]]);
  });
});

describe("柱子描边", () => {
  test("堆叠段的起点不随描边宽度改变", () => {
    const segment = { values: [10], data: [9.52] };
    expect(render(true, segment).bounds[0][0]).toBeCloseTo(102.4);
    const wide = render(true, { ...segment, border: 3 });
    expect(wide.bounds[0][0]).toBeCloseTo(102.4);
    expect(wide.strokes[0].width).toBe(3);
  });

  test("阈值纯色和渐变沿用柱子填充描边", () => {
    for (const gradient of ["none", "bar", "inside"] as const) {
      const { strokes: [stroke], bounds } = render(true, { gradient });
      expect(bounds[0]).toEqual([101, 150]);
      if (gradient === "none") expect(stroke.color).toBe("#ff0000");
      else expect(stroke.color).toMatchObject({ addColorStop: expect.any(Function) });
    }
  });

  test("非法宽度回退到默认描边", () => {
    for (const border of ["abc", -1, Infinity]) {
      expect(render(true, { border }).strokes[0].width).toBe(1);
    }
  });
});

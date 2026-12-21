import { describe, expect, test } from "vitest";
import { cartesian, drawing } from "./cartesian";

describe("坐标轴刻度", () => {
  test.each([
    { direction: "左", dx: -5, dy: 0, width: undefined, shift: 0.5 },
    { direction: "右", dx: 5, dy: 0, width: 2, shift: 1 },
    { direction: "上", dx: 0, dy: -5, width: "2", shift: 1 },
    { direction: "下", dx: 0, dy: 5, width: "abc", shift: 0.5 },
  ])("向$direction 的刻度从轴线边缘开始，长度不变", ({ dx, dy, width, shift }) => {
    const { categories: axis } = cartesian(!!dx, { axisLine: { lineStyle: { width } } });
    axis.stickLines = [[{ x: 100, y: 300 }, { x: 100 + dx, y: 300 + dy }]] as any;
    const { ctx, strokes } = drawing();
    axis.draw(ctx);
    const x = 100 + Math.sign(dx) * shift;
    const y = 300 + Math.sign(dy) * shift;
    expect(strokes[0].points).toEqual([[x, y], [x + dx, y + dy]]);
    expect(strokes[1].width).toBe(shift * 2);
    expect(strokes[1].points[0]).toEqual([100, 300]);
  });

  test("隐藏轴线时刻度不偏移，隐藏标签时对应刻度也隐藏", () => {
    const { categories: axis } = cartesian(true, { axisLine: { show: false } });
    axis.stickLines = [50, 100].map(y => [{ x: 100, y }, { x: 95, y }]) as any;
    axis.tickRenders = [{ isVisible: () => true }, { isVisible: () => false }];
    const { ctx, strokes } = drawing();
    axis.draw(ctx);
    expect(strokes.map(s => s.points)).toEqual([[[100, 50], [95, 50]]]);
  });
});

describe("坐标系分隔线", () => {
  test.each([
    { name: "横轴", horizontal: false, axis: {}, width: 1, covered: true },
    { name: "纵轴", horizontal: true, axis: {}, width: 1, covered: true },
    { name: "粗轴线", horizontal: true, axis: { axisLine: { lineStyle: { width: 2 } } }, width: 1, covered: true },
    { name: "粗分隔线", horizontal: true, axis: {}, width: 3, covered: false },
    { name: "轴线隐藏", horizontal: true, axis: { axisLine: { show: false } }, width: 1, covered: false },
    { name: "轴隐藏", horizontal: true, axis: { show: false }, width: 1, covered: false },
  ])("$name 时仅跳过完全被覆盖的分隔线", ({ horizontal, axis, width, covered }) => {
    const { coordinate, values } = cartesian(horizontal, axis);
    values.setAxisParam({ type: "value", axisLine: { show: false }, splitLine: { lineStyle: { color: ["red"], width } } });
    const at = (d: number) => horizontal
      ? [{ x: 100 + d, y: 300 }, { x: 100 + d, y: 0 }]
      : [{ x: 100, y: 300 - d }, { x: 600, y: 300 - d }];
    values.splitLines = [at(0), at(0.75), at(100)];
    const { ctx, strokes } = drawing();
    coordinate.draw(ctx);
    const grid = strokes.filter(s => s.color === "red");
    expect(grid.map(s => s.points[0])).toEqual(values.splitLines.slice(covered ? 1 : 0).map(([p]) => [p.x, p.y]));
    expect(strokes.length - grid.length).toBe(axis.show === false || axis.axisLine?.show === false ? 0 : 1);
  });
});

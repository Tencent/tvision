import { describe, expect, test, vi } from "vitest";
import ScrollView, { resolveScrollbarStyle } from "@tvision-charts/src/view/scrollView";

function createContext() {
  return {
    arc: vi.fn((_x: number, _y: number, radius: number) => {
      if (radius < 0) throw new DOMException("Negative arc radius", "IndexSizeError");
    }),
    beginPath: vi.fn(),
    clip: vi.fn(),
    closePath: vi.fn(),
    fill: vi.fn(),
    lineTo: vi.fn(),
    moveTo: vi.fn(),
    restore: vi.fn(),
    save: vi.fn(),
    stroke: vi.fn(),
  };
}

test.each([false, true])("skips collapsed scrollbar tracks and draws after resizing (custom style: %s)", (customStyle) => {
  const view = new ScrollView();
  if (customStyle) view.setScrollbarStyle({ thumbColor: "#000" });
  const context = createContext();
  const canvas = context as unknown as CanvasRenderingContext2D;

  for (const size of [0, 10, view.barWidth]) {
    view.calculateLayout({ x: 0, y: 0, width: size, height: size });
    expect(() => view.draw(canvas)).not.toThrow();
    expect(context.arc).not.toHaveBeenCalled();
    expect(view.getHorizontalScrollSize().width).toBe(0);
    expect(view.getVerticalScrollSize().height).toBe(0);
  }

  view.calculateLayout({ x: 0, y: 0, width: 100, height: 100 });
  expect(() => view.draw(canvas)).not.toThrow();
  expect(context.arc).toHaveBeenCalled();
});

test.each([
  { option: {}, dark: false, thumbColor: "rgba(0, 0, 0, 0.2)", hoverColor: "rgba(0, 0, 0, 0.35)" },
  { option: null, dark: true, thumbColor: "rgba(255, 255, 255, 0.45)", hoverColor: "rgba(255, 255, 255, 0.65)" },
])("resolveScrollbarStyle falls back to theme defaults (%s, dark: %s)", ({ option, dark, thumbColor, hoverColor }) => {
  expect(resolveScrollbarStyle(option, dark)).toEqual({
    thumbColor,
    thumbHoverColor: hoverColor,
    barWidth: 8,
    radius: undefined,
  });
});

test("resolveScrollbarStyle prefers explicit config and ignores non-positive barWidth", () => {
  expect(resolveScrollbarStyle({ color: "#111", hoverColor: "#222", barWidth: 12, radius: 6 }, true)).toEqual({
    thumbColor: "#111",
    thumbHoverColor: "#222",
    barWidth: 12,
    radius: 6,
  });
  expect(resolveScrollbarStyle({ barWidth: 0 }).barWidth).toBe(8);
  expect(resolveScrollbarStyle({ barWidth: -3 }).barWidth).toBe(8);
});

describe("scrollBy", () => {
  function setup() {
    const view = new ScrollView();
    view.setRangeRect({ x: 0, y: 0, width: 500, height: 500 });
    view.setWidth(100);
    view.setHeight(100);
    view.resetInnerViewRect();
    return view;
  }

  test("moves the viewport by the given offset", () => {
    const view = setup();
    view.scrollBy(30, 50);
    expect(view.viewLeftTop).toEqual({ x: 30, y: 50 });
  });

  test("clamps to the scrollable range on both ends", () => {
    const view = setup();
    const { horizontal, vertical } = view.showScroll();
    const { usefulWidth, usefulHeight } = view.getScrollSizes(horizontal, vertical);
    const maxX = 500 - usefulWidth;
    const maxY = 500 - usefulHeight;

    view.scrollBy(10000, 10000);
    expect(view.viewLeftTop).toEqual({ x: maxX, y: maxY });

    view.scrollBy(-10000, -10000);
    expect(view.viewLeftTop).toEqual({ x: 0, y: 0 });
  });

  test("only notifies when the viewport actually moves", () => {
    const view = setup();
    const onDirty = vi.fn();
    view.setOnDirty(onDirty);

    view.scrollBy(0, 0);
    expect(onDirty).not.toHaveBeenCalled();

    view.scrollBy(0, 10);
    expect(onDirty).toHaveBeenCalledTimes(1);
  });
});

test("minScrollThumbRatio shrinks the minimum thumb on short tracks", () => {
  const view = new ScrollView();
  view.setRangeRect({ x: 0, y: 0, width: 500, height: 500 });
  view.setWidth(40);
  view.setHeight(40);
  view.resetInnerViewRect();

  // 默认（ratio = 1）：最小滑块取 30，被收到「轨道长度 - 1」，滑块几乎占满轨道
  expect(view.getVerticalScrollSize().height).toBe(25);

  // 图例滚动条（ratio = 0.5）：最小滑块收到轨道的一半，保证有可拖动距离
  view.minScrollThumbRatio = 0.5;
  expect(view.getVerticalScrollSize().height).toBe(13);
});

describe("scrollbar dragging", () => {
  function setupDrag() {
    const view = new ScrollView();
    view.setPosition(20, 30);
    view.setWidth(300);
    view.setHeight(180);
    view.setRangeRect({ x: 20, y: 30, width: 800, height: 600 });
    view.setViewLeftTop({ x: 20, y: 30 });
    view.resetInnerViewRect();
    view.canDragView = () => true;
    return view;
  }

  test.each(["x", "y"] as const)("moves only the %s thumb along its track without resizing", (axis) => {
    const view = setupDrag();
    const thumb = () => axis === "x" ? view.getHorizontalScrollRect()! : view.getVerticalScrollRect()!;
    const initial = thumb();
    const start = { offsetX: initial.x + initial.width / 2, offsetY: initial.y + initial.height / 2 };
    const move = (distance: number) => view.onMouseMove({
      offsetX: start.offsetX + (axis === "x" ? distance : 0),
      offsetY: start.offsetY + (axis === "y" ? distance : 0),
    });
    const other = axis === "x" ? "y" : "x";
    const origin = { ...view.viewLeftTop };
    view.onMouseDown(start);
    move(20);
    expect(thumb()[axis]).toBeCloseTo(initial[axis] + 20);
    expect(view.viewLeftTop[axis]).toBeGreaterThan(origin[axis]);
    expect(view.viewLeftTop[other]).toBe(origin[other]);
    move(1000);
    const end = thumb();
    expect(end.width).toBe(initial.width);
    expect(end.height).toBe(initial.height);
    const { usefulWidth, usefulHeight } = view.getScrollSizes(true, true);
    expect(axis === "x" ? end.x + end.width : end.y + end.height)
      .toBeCloseTo(initial[axis] + (axis === "x" ? usefulWidth : usefulHeight));
    move(0);
    view.onMouseUp();
    move(10);
    expect(view.viewLeftTop).toEqual(origin);
  });

  test("dragging the canvas pans content in the pointer direction", () => {
    const view = setupDrag();
    view.onMouseDown({ offsetX: 100, offsetY: 100 });
    view.onMouseMove({ offsetX: 110, offsetY: 120 });
    view.onMouseUp();
    expect(view.viewLeftTop).toEqual({ x: 10, y: 10 });
  });
});

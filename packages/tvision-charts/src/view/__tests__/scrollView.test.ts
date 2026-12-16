import { describe, expect, test, vi } from "vitest";
import ScrollView, { resolveScrollbarStyle } from "../scrollView";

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

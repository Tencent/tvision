// @vitest-environment jsdom
import { expect, test, vi } from "vitest";
import EventHandler from "../../../event/EventHandler";
import { Dependency } from "../../../utils/dependency";
import { Legend } from "../Legend";
import { LegendItem } from "../legendItem";
import PaginationLocalElement, { ScrollLegend } from "../PaginationLocalElement";

function makeLegend(widths: number[], gap = 0) {
  const legend = new Legend(100);
  legend.setOptionManager({ getFromOption: (key: string) => key === "legend.itemGap" ? gap : 0 });
  legend.setLegends(widths.map((width, index) => {
    const item = new LegendItem();
    item.setName(String(index));
    item.getSize = () => ({ width, height: 20 });
    return item;
  }));
  return legend;
}

test.each([
  ["left", 0, 0],
  ["middle", 5, 30],
  ["right", 10, 60],
] as const)("wraps with %s alignment, including gaps and exact fits", (align, first, last) => {
  const legend = makeLegend([40, 40, 40], 10);
  legend.setAlign(align);
  expect(legend.items.map(({ x, y }) => [x, y])).toEqual([[first, 0], [first + 50, 0], [last, 25]]);
  expect(legend.getHeight()).toBe(45);
  expect(legend.getInnerWidth()).toBe(first + 90);
  legend.setWidth(140);
  legend.calculate();
  expect(legend.getHeight()).toBe(20);
  expect(legend.getInnerWidth()).toBe(140);
});

function setup(widths = [60, 60, 60, 60]) {
  const render = new ScrollLegend();
  render.setPaddings({ paddingTop: 0, paddingBottom: 0, paddingLeft: 0, paddingRight: 0 });
  render.setLegend(makeLegend(widths));
  render.setMaxHeight(40);
  render.calculateLayout({ x: 0, y: 0, width: 100, height: 40 });
  return render;
}

test("reserves room for a vertical bar and remeasures after widening", () => {
  const render = setup([95, 60, 60]);
  expect(render.scrollView.showScroll()).toEqual({ horizontal: true, vertical: true });
  expect(render.applySize(220)?.height).toBe(20);
  render.calculateLayout({ x: 0, y: 0, width: 220, height: 20 });
  expect(render.scrollView.showScroll()).toEqual({ horizontal: false, vertical: false });
});

function wheel(deltaY: number) {
  return { offsetX: 10, offsetY: 10, deltaY, deltaX: 0, preventDefault: vi.fn(), stopPropagation: vi.fn() };
}

test("only the active legend receives events after refresh, mode switch and cleanup", () => {
  const container = document.createElement("div");
  const scroll = () => container.dispatchEvent(new WheelEvent("wheel", {
    clientX: 10, clientY: 10, deltaY: 10, cancelable: true,
  }));
  const handler = new EventHandler();
  const deps = new Dependency();
  const old = setup();
  const active = setup();
  const oldHover = vi.fn();
  const activeHover = vi.fn();
  old.setLegendHover(oldHover);
  active.setLegendHover(activeHover);
  old.initEventListener(handler, deps, container);
  active.initEventListener(handler, deps, container);
  handler.dispatchEvent("mouseleave", {});
  expect(oldHover).not.toHaveBeenCalled();
  expect(activeHover).toHaveBeenCalledTimes(1);
  expect(scroll()).toBe(false);
  expect(old.scrollView.viewLeftTop.y).toBe(0);
  expect(active.scrollView.viewLeftTop.y).toBe(10);
  const paged = new PaginationLocalElement();
  paged.initEventListener(handler, deps);
  expect(scroll()).toBe(true);
  expect(active.scrollView.viewLeftTop.y).toBe(10);
  active.initEventListener(handler, deps, container);
  deps.clear();
  expect(scroll()).toBe(true);
  expect(active.scrollView.viewLeftTop.y).toBe(10);
});

test.each([
  { axis: "y", widths: [60, 60, 60, 60] },
  { axis: "x", widths: [150] },
] as const)("hands wheel events back at both $axis boundaries", ({ axis, widths }) => {
  const render = setup([...widths]);
  const send = (delta: number, consumed: boolean) => {
    const event = wheel(delta);
    render.onMouseWheel(event as unknown as WheelEvent);
    expect(event.preventDefault).toHaveBeenCalledTimes(Number(consumed));
    expect(event.stopPropagation).toHaveBeenCalledTimes(Number(consumed));
  };
  send(-10, false);
  send(10, true);
  expect(render.scrollView.viewLeftTop[axis]).toBe(10);
  render.scrollView.scrollBy(1000, 1000);
  send(10, false);
  send(-10, true);
});

test.each([
  { widths: [60, 60, 60, 60], expected: "1" },
  { widths: [70, 20, 70, 70], expected: null },
])("updates hover under a stationary pointer after scrolling to $expected", ({ widths, expected }) => {
  const render = setup(widths);
  const hover = vi.fn();
  render.setLegendHover(hover);
  const event = new WheelEvent("wheel", { clientX: 55, clientY: 10, deltaY: 20 });
  render.onMouseMoveForHover(event);
  expect(hover).toHaveBeenLastCalledWith("0");
  render.onMouseWheel(event);
  expect(hover).toHaveBeenLastCalledWith(expected);
  render.onMouseWheel(event);
  hover.mockClear();
  render.onMouseWheel(event);
  expect(hover).not.toHaveBeenCalled();
});

test("hidden legends ignore item clicks and scrollbar presses until shown again", () => {
  const render = setup();
  const click = vi.fn();
  const press = vi.spyOn(render.scrollView, "onMouseDown");
  render.setLegendClick(click);
  const item = { offsetX: 55, offsetY: 10 };
  const thumb = render.scrollView.getVerticalScrollRect()!;
  const bar = { offsetX: thumb.x + thumb.width / 2, offsetY: thumb.y + thumb.height / 2 };
  render.legend.setVisible(false);
  render.onMouseDown(item);
  render.onMouseDown(bar);
  expect(click).not.toHaveBeenCalled();
  expect(press).not.toHaveBeenCalled();
  render.legend.setVisible(true);
  render.onMouseDown(item);
  render.onMouseDown(bar);
  expect(click).toHaveBeenCalledTimes(1);
  expect(press).toHaveBeenCalledTimes(1);
});

// @vitest-environment jsdom
import { describe, expect, test, vi } from 'vitest';
import EventHandler, {
  createMouseEventFromTouchEvent,
  getEventPosition,
  PROPERTY_CHANGE,
} from "@tvision-charts/src/event/EventHandler";

describe("EventHandler", () => {
  test("click", () => {
    const eventHandle = new EventHandler();
    const mockFn = vi.fn();
    eventHandle.registerListener("click", mockFn);
    eventHandle.clickListener({});
    expect(mockFn).toBeCalled();
  });

  test("mousewheel", () => {
    const eventHandle = new EventHandler();
    const mockFn = vi.fn();
    eventHandle.registerListener("mousewheel", mockFn);
    eventHandle.mousewheelListener({});
    expect(mockFn).toBeCalled();
  });

  test("mouseup", () => {
    const eventHandle = new EventHandler();
    const mockFn = vi.fn();
    eventHandle.registerListener("mouseup", mockFn);
    eventHandle.mouseupListener({});
    expect(mockFn).toBeCalled();
  });

  test("mouseleave", () => {
    const eventHandle = new EventHandler();
    const mockFn = vi.fn();
    eventHandle.registerListener("mouseleave", mockFn);
    eventHandle.mouseleaveListener({});
    expect(mockFn).toBeCalled();
  });

  test("mousedown", () => {
    const eventHandle = new EventHandler();
    const mockFn = vi.fn();
    eventHandle.registerListener("mousedown", mockFn);
    eventHandle.mousedownListener({stopPropagation: ()=>{}});
    expect(mockFn).toBeCalled();
  });

  test("mousemove", () => {
    const eventHandle = new EventHandler();
    const mockFn = vi.fn();
    eventHandle.registerListener("mousemove", mockFn);
    eventHandle.mousemoveListener({});
    expect(mockFn).toBeCalled();
  });

  test("unRegisterListener", () => {
    const eventHandle = new EventHandler();
    const mockFn = vi.fn();
    eventHandle.registerListener("click", mockFn);
    eventHandle.unRegisterListener("click", mockFn);
    eventHandle.clickListener({});
    expect(mockFn).toBeCalledTimes(0);
  });

  test("listenersMap", () => {
    const eventHandle = new EventHandler();
    const mockFn = vi.fn();
    const mockFn1 = vi.fn();
    eventHandle.registerListener("click", mockFn);
    eventHandle.registerListener("click", mockFn1);
    eventHandle.clickListener({});
    expect(mockFn).toBeCalled();
  });

  test("getEventPosition", () => {
    const x = 1;
    const y = 2;
    const result = getEventPosition({
      offsetX: x,
      offsetY: y,
    });

    expect(result.x).toEqual(x);
    expect(result.y).toEqual(y);
  });

  test("getEventPosition supports touch events relative to target", () => {
    const result = getEventPosition({
      changedTouches: [{ clientX: 30, clientY: 40 }],
      target: {
        getBoundingClientRect: () => ({ left: 5, top: 10 }),
      },
    });
    expect(result).toEqual({ x: 25, y: 30 });
  });

  test("getEventPosition prefers target over currentTarget for touch events", () => {
    const result = getEventPosition({
      changedTouches: [{ clientX: 30, clientY: 40 }],
      target: {
        getBoundingClientRect: () => ({ left: 5, top: 10 }),
      },
      currentTarget: {
        getBoundingClientRect: () => ({ left: 100, top: 100 }),
      },
    });
    expect(result).toEqual({ x: 25, y: 30 });
  });

  test("getEventPosition ignores NaN offsetX and falls back to layerX", () => {
    expect(getEventPosition({ offsetX: Number.NaN, offsetY: Number.NaN, layerX: 3, layerY: 4 }))
      .toEqual({ x: 3, y: 4 });
  });

  test("createMouseEventFromTouchEvent normalizes touch position", () => {
    const preventDefault = vi.fn();
    const stopPropagation = vi.fn();
    const event = createMouseEventFromTouchEvent({
      type: 'touchstart',
      changedTouches: [{ clientX: 30, clientY: 40, identifier: 1 }],
      target: {
        getBoundingClientRect: () => ({ left: 5, top: 10 }),
      },
      preventDefault,
      stopPropagation,
    }, 'mousedown');

    expect(event.offsetX).toBe(25);
    expect(event.offsetY).toBe(30);
    expect(event.clientX).toBe(30);
    expect(event.clientY).toBe(40);
    expect(event.type).toBe('mousedown');
    expect(event.buttons).toBe(1);
    event.preventDefault();
    event.stopPropagation();
    expect(preventDefault).toHaveBeenCalled();
    expect(stopPropagation).toHaveBeenCalled();
  });

  test("createMouseEventFromTouchEvent marks mouseup as released", () => {
    const event = createMouseEventFromTouchEvent({
      type: 'touchend',
      changedTouches: [{ clientX: 30, clientY: 40 }],
    }, 'mouseup');
    expect(event.buttons).toBe(0);
  });

  test("touch events are translated to mouse events and synthesize click", () => {
    vi.spyOn(Date, 'now').mockReturnValue(1000);
    const eventHandle = new EventHandler();
    const mousedown = vi.fn();
    const touchstart = vi.fn();
    const mousemove = vi.fn();
    const touchmove = vi.fn();
    const mouseup = vi.fn();
    const click = vi.fn();
    eventHandle.registerListener("mousedown", mousedown);
    eventHandle.registerListener("touchstart", touchstart);
    eventHandle.registerListener("mousemove", mousemove);
    eventHandle.registerListener("touchmove", touchmove);
    eventHandle.registerListener("mouseup", mouseup);
    eventHandle.registerListener("click", click);

    const touch = { clientX: 10, clientY: 20, identifier: 1 };
    const startEvent: any = {
      type: 'touchstart',
      touches: [touch],
      changedTouches: [touch],
      preventDefault: vi.fn(),
      stopPropagation: vi.fn(),
    };
    eventHandle.touchstartListener(startEvent);
    expect(mousedown).toHaveBeenCalledTimes(1);
    expect(mousedown.mock.calls[0][0].offsetX).toBe(10);
    // touchstart 先于 mousedown 派发，图表可先清理上一次 hover/tooltip
    expect(touchstart).toHaveBeenCalledTimes(1);
    expect(touchstart.mock.calls[0][0].type).toBe('touchstart');
    expect(touchstart.mock.invocationCallOrder[0])
      .toBeLessThan(mousedown.mock.invocationCallOrder[0]);
    expect(startEvent.preventDefault).toHaveBeenCalled();
    expect(startEvent.stopPropagation).toHaveBeenCalled();

    const moveTouch = { clientX: 12, clientY: 22, identifier: 1 };
    const moveEvent: any = {
      type: 'touchmove',
      touches: [moveTouch],
      changedTouches: [moveTouch],
      preventDefault: vi.fn(),
    };
    eventHandle.touchmoveListener(moveEvent);
    expect(touchmove).toHaveBeenCalledTimes(1);
    expect(touchmove.mock.calls[0][0].offsetX).toBe(12);
    // 触摸拖拽过程中不派发 mousemove，避免触发 hover/tooltip
    expect(mousemove).not.toHaveBeenCalled();
    expect(moveEvent.preventDefault).toHaveBeenCalled();

    const endTouch = { clientX: 12, clientY: 22, identifier: 1 };
    const endEvent: any = {
      type: 'touchend',
      touches: [],
      changedTouches: [endTouch],
      preventDefault: vi.fn(),
    };
    eventHandle.touchendListener(endEvent);
    expect(click).toHaveBeenCalledTimes(1);
    // 点击结束补一次 mousemove，让移动端点击也能触发 hover/tooltip
    expect(mousemove).toHaveBeenCalledTimes(1);
    expect(mousemove.mock.calls[0][0].offsetX).toBe(12);
    expect(mouseup).toHaveBeenCalledTimes(1);
    // click 必须先于 mouseup 派发，保证拖拽上下文在 click 处理时仍然有效
    expect(click.mock.invocationCallOrder[0])
      .toBeLessThan(mouseup.mock.invocationCallOrder[0]);
    vi.restoreAllMocks();
  });

  test("touch drag does not dispatch mousemove or click", () => {
    vi.spyOn(Date, 'now').mockReturnValue(1000);
    const eventHandle = new EventHandler();
    const mousemove = vi.fn();
    const mouseup = vi.fn();
    const click = vi.fn();
    eventHandle.registerListener("mousemove", mousemove);
    eventHandle.registerListener("mouseup", mouseup);
    eventHandle.registerListener("click", click);
    const touch = { clientX: 10, clientY: 20, identifier: 1 };
    eventHandle.touchstartListener({
      touches: [touch],
      changedTouches: [touch],
      preventDefault: vi.fn(),
      stopPropagation: vi.fn(),
    });
    const moveTouch = { clientX: 60, clientY: 70, identifier: 1 };
    eventHandle.touchmoveListener({
      touches: [moveTouch],
      changedTouches: [moveTouch],
      preventDefault: vi.fn(),
    });
    eventHandle.touchendListener({
      touches: [],
      changedTouches: [moveTouch],
      preventDefault: vi.fn(),
    });
    expect(mousemove).not.toHaveBeenCalled();
    expect(click).not.toHaveBeenCalled();
    expect(mouseup).toHaveBeenCalledTimes(1);
    vi.restoreAllMocks();
  });

  test("touchcancel ends dragging without synthesizing click", () => {
    const eventHandle = new EventHandler();
    const mouseup = vi.fn();
    const click = vi.fn();
    eventHandle.registerListener("mouseup", mouseup);
    eventHandle.registerListener("click", click);
    const touch = { clientX: 10, clientY: 20, identifier: 1 };
    eventHandle.touchstartListener({
      touches: [touch],
      changedTouches: [touch],
      preventDefault: vi.fn(),
      stopPropagation: vi.fn(),
    });
    eventHandle.touchcancelListener({
      touches: [],
      changedTouches: [touch],
      preventDefault: vi.fn(),
    });
    expect(click).not.toHaveBeenCalled();
    expect(mouseup).toHaveBeenCalledTimes(1);
  });

  test("destroy", () => {
    const eventHandle = new EventHandler();
    const mockFn = vi.fn();
    eventHandle.registerListener("click", mockFn);
    eventHandle.destroy();
    eventHandle.clickListener({});
    expect(mockFn).toBeCalledTimes(0);
  });

  test("dispatchPropertyChangeEvent", () => {
    const eventHandle = new EventHandler();
    const mockFn = vi.fn();
    eventHandle.registerListener(PROPERTY_CHANGE, mockFn);
    eventHandle.dispatchPropertyChangeEvent({});
    expect(mockFn).toBeCalled();
  });
});

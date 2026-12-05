// @vitest-environment jsdom
import { describe, expect, test, vi } from 'vitest';
import EventHandler, {
  getEventPosition,
  PROPERTY_CHANGE,
} from "../../src/event/EventHandler";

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

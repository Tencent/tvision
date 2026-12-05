import { beforeEach, describe, expect, test, vi } from 'vitest';
import UserEvent from "../../src/event/userEvent";

const clickGroupId = "clickGroupId";
const instanceId = "instanceId";
const key = "key";

describe("EventHandler", () => {
  beforeEach(() => {
    const { EVENT_IDS, Event } = UserEvent;
    Event.removeAll(EVENT_IDS.click);
  });

  test("hasListen click", () => {
    const { EVENT_IDS, Event } = UserEvent;
    const mockFn = vi.fn();
    Event.listen(EVENT_IDS.click, mockFn, clickGroupId);
    const result = Event.hasListen(EVENT_IDS.click);
    expect(result).toEqual(true);
  });

  test("hasListen false", () => {
    const { EVENT_IDS, Event } = UserEvent;
    const mockFn = vi.fn();
    Event.listen(EVENT_IDS.click, mockFn, clickGroupId);
    Event.remove(EVENT_IDS.click, mockFn, clickGroupId);
    Event.trigger(EVENT_IDS.click, { groupId: clickGroupId });
    expect(mockFn).toBeCalledTimes(0);
  });

  test("hasListen false groupId", () => {
    const { EVENT_IDS, Event } = UserEvent;
    const mockFn = vi.fn();
    Event.listen(EVENT_IDS.click, mockFn, clickGroupId);
    Event.remove(EVENT_IDS.click, mockFn, clickGroupId);
    Event.trigger(EVENT_IDS.click, { groupId: clickGroupId });
    expect(mockFn).toBeCalledTimes(0);
  });

  test("hasListen click groupId", () => {
    const { EVENT_IDS, Event } = UserEvent;
    const mockFn = vi.fn();
    Event.listen(EVENT_IDS.click, mockFn, clickGroupId);
    Event.trigger(EVENT_IDS.click, { groupId: clickGroupId });
    expect(mockFn).toBeCalled();
  });

  test("connect", () => {
    const { EVENT_IDS, Event, TCharts } = UserEvent;
    const mockFn = vi.fn();
    TCharts.connect(clickGroupId);
    Event.listen(EVENT_IDS.click, mockFn, clickGroupId);
    Event.trigger(EVENT_IDS.click);
    expect(mockFn).toBeCalled();
  });

  test("registerMap", () => {
    const { TCharts } = UserEvent;
    const polygonJSON = { a: 1 };

    TCharts.registerMap(key, polygonJSON);

    const result = TCharts.getChartMapMemory(key);

    expect(result).toEqual(polygonJSON);
  });

  test("setDataZoom", () => {
    const { TCharts } = UserEvent;
    const data = { start: 0, end: 1 };
    TCharts.setDataZoom(key, data);
    const result = TCharts.getDataZoom(key);
    expect(result).toEqual(data);
  });

  test("deleteDataZoom", () => {
    const { TCharts } = UserEvent;
    const data = { start: 0, end: 1 };
    TCharts.setDataZoom(key, data);
    TCharts.deleteDataZoom(key);
    const result = TCharts.getDataZoom(key);
    expect(result).toEqual(undefined);
  });

  test("removeByInstanceId", () => {
    const { EVENT_IDS, Event } = UserEvent;
    const mockFn = vi.fn();
    Event.listen(EVENT_IDS.click, mockFn, clickGroupId, instanceId);
    Event.removeByInstanceId(instanceId);
    Event.trigger(EVENT_IDS.click);
    expect(mockFn).toBeCalledTimes(0);
  });
});

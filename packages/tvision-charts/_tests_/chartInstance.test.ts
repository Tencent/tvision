// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import Chart from '../src/chart';
import { ChartCore } from '../src/chart-core';

const ID_STRING = 'tcharts-instance';

const createContainer = () => {
  const container = document.createElement('div');
  Object.defineProperties(container, {
    clientWidth: { value: 800 },
    clientHeight: { value: 500 },
  });
  document.body.appendChild(container);
  return container;
};

const getOptionFromDom = (dom: HTMLElement) => {
  const instanceId = dom.getAttribute(ID_STRING);
  return window.__tcharts_map__[instanceId]?.optionManager.getOption();
};

describe('按实例 ID 获取图表配置', () => {
  let charts: Chart[];

  beforeEach(() => {
    const context = {
      beginPath: vi.fn(),
      clearRect: vi.fn(),
      fill: vi.fn(),
      fillRect: vi.fn(),
      fillText: vi.fn(),
      lineTo: vi.fn(),
      measureText: vi.fn(() => ({ width: 10 })),
      moveTo: vi.fn(),
      rect: vi.fn(),
      restore: vi.fn(),
      save: vi.fn(),
      setTransform: vi.fn(),
      stroke: vi.fn(),
    };
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation((type) => (
      type === '2d' ? context as unknown as CanvasRenderingContext2D : null
    ));
    charts = [];
  });

  afterEach(() => {
    charts.forEach((chart) => chart.destroy());
    // 实例表挂在 window 上且跨用例共享，清掉残留条目，避免用例之间相互影响
    Object.keys(window.__tcharts_map__).forEach((key) => {
      delete window.__tcharts_map__[key];
    });
    document.body.innerHTML = '';
    vi.restoreAllMocks();
  });

  const createChart = (dom: HTMLElement, type = 'line') => {
    const chart = new Chart(type, dom);
    charts.push(chart);
    return chart;
  };

  it('可通过容器属性与 window.__tcharts_map__ 读取合并后的配置', () => {
    const dom = createContainer();
    const chart = createChart(dom);
    chart.setOption({
      series: [{ type: 'line', name: '销量', data: [10, 20, 30] }],
    } as any, 'tvision');

    const instanceId = dom.getAttribute(ID_STRING);
    expect(instanceId).toMatch(/^[0-9a-f-]{36}$/);
    expect(window.__tcharts_map__[instanceId]).toBe(chart);
    const option = getOptionFromDom(dom);
    expect(option).toBe(chart.getOption());
    expect(option.series[0].name).toBe('销量');
    expect(option.series[0].data).toEqual([10, 20, 30]);
  });

  it('未 setOption 时实例已登记，但配置为 undefined', () => {
    const dom = createContainer();
    const chart = createChart(dom);

    expect(window.__tcharts_map__[dom.getAttribute(ID_STRING)]).toBe(chart);
    expect(chart.getOption()).toBeUndefined();
  });

  it('重复 setOption 不改变实例 ID，读取到的是最新配置', () => {
    const dom = createContainer();
    const chart = createChart(dom);
    const instanceId = dom.getAttribute(ID_STRING);
    chart.setOption({ series: [{ type: 'line', name: '第一次', data: [1] }] } as any, 'tvision');
    chart.setOption({ series: [{ type: 'line', name: '第二次', data: [2] }] } as any, 'tvision');

    expect(dom.getAttribute(ID_STRING)).toBe(instanceId);
    expect(getOptionFromDom(dom).series[0].name).toBe('第二次');
  });

  it('destroy 后实例表条目与容器索引属性被移除，且可重复调用', () => {
    const dom = createContainer();
    const chart = createChart(dom);
    const instanceId = dom.getAttribute(ID_STRING);
    chart.setOption({ series: [{ type: 'line', name: '销量', data: [1] }] } as any, 'tvision');

    chart.destroy();
    chart.destroy();

    expect(window.__tcharts_map__[instanceId]).toBeUndefined();
    expect(dom.hasAttribute(ID_STRING)).toBe(false);
    expect(ChartCore.getInstance(instanceId)).toBeUndefined();
    expect(ChartCore.getInstanceByDom(dom)).toBeUndefined();
  });

  it('同一容器重复创建时，旧实例被销毁且实例表中只剩新实例', () => {
    const dom = createContainer();
    const oldChart = createChart(dom);
    const oldOption = oldChart.getOption;
    oldChart.setOption({ series: [{ type: 'line', name: '旧', data: [1] }] } as any, 'tvision');
    const newChart = createChart(dom);

    expect(window.__tcharts_map__[oldChart.instanceId]).toBeUndefined();
    expect(oldOption.call(oldChart)).toEqual({});
    expect(dom.getAttribute(ID_STRING)).toBe(newChart.instanceId);
    expect(Object.keys(window.__tcharts_map__)).toEqual([newChart.instanceId]);
    expect(ChartCore.getInstanceByDom(dom)).toBe(newChart);
  });

  it('切换容器后，旧容器的索引属性被移除，新容器可查到同一实例', () => {
    const oldDom = createContainer();
    const chart = createChart(oldDom);
    const newDom = createContainer();

    chart.setParentDom(newDom);

    expect(oldDom.hasAttribute(ID_STRING)).toBe(false);
    expect(newDom.getAttribute(ID_STRING)).toBe(chart.instanceId);
    expect(ChartCore.getInstanceByDom(newDom)).toBe(chart);
    expect(ChartCore.getInstanceByDom(oldDom)).toBeUndefined();
  });

  it('同一实例在原容器上重新初始化不会销毁自己', () => {
    const dom = createContainer();
    const chart = createChart(dom);
    chart.setOption({ series: [{ type: 'line', name: '销量', data: [1] }] } as any, 'tvision');

    chart.setParentDom(dom);

    expect(window.__tcharts_map__[chart.instanceId]).toBe(chart);
    expect(chart.getOption().series[0].name).toBe('销量');
  });

  it('getOptionSnapshot 返回深拷贝，修改快照不影响实例配置，函数字段保留', () => {
    const dom = createContainer();
    const chart = createChart(dom);
    const formatter = () => 'tooltip';
    chart.setOption({
      tooltip: { formatter },
      series: [{ type: 'line', name: '销量', data: [1, 2] }],
    } as any, 'tvision');

    const snapshot = chart.getOptionSnapshot();
    snapshot.series[0].data.push(99);
    snapshot.series[0].name = '被修改';

    expect(chart.getOption().series[0].data).toEqual([1, 2]);
    expect(chart.getOption().series[0].name).toBe('销量');
    expect(snapshot.tooltip.formatter).toBe(formatter);
  });

  it('不传容器也能创建并登记实例，静态查询对空参数返回 undefined', () => {
    const instance = createChart(null);

    expect(window.__tcharts_map__[instance.instanceId]).toBe(instance);
    expect(ChartCore.getInstance('')).toBeUndefined();
    expect(ChartCore.getInstanceByDom(null)).toBeUndefined();
  });

  it('静态查询不会命中 Object.prototype 上的属性', () => {
    expect(ChartCore.getInstance('toString')).toBeUndefined();
    expect(ChartCore.getInstance('constructor')).toBeUndefined();
    expect(ChartCore.getInstance('__proto__')).toBeUndefined();
    expect(ChartCore.getInstance('not-exist')).toBeUndefined();
  });

  it('容器上残留原型属性名等异常实例 ID 时，仍可正常创建图表', () => {
    const dom = createContainer();
    dom.setAttribute(ID_STRING, 'constructor');

    const chart = createChart(dom);

    expect(dom.getAttribute(ID_STRING)).toBe(chart.instanceId);
  });

  it('destroy 后容器内创建的图表 DOM 被移除', () => {
    const dom = createContainer();
    const chart = createChart(dom);
    expect(dom.childElementCount).toBeGreaterThan(0);

    chart.destroy();

    expect(dom.childElementCount).toBe(0);
  });

  it('初始化失败时不留实例表条目、容器索引与已挂载的 DOM', () => {
    const dom = createContainer();
    vi.spyOn(ChartCore.prototype, 'initInnerObject').mockImplementationOnce(() => {
      throw new Error('init failed');
    });

    expect(() => new Chart('line', dom)).toThrow('init failed');
    expect(Object.keys(window.__tcharts_map__)).toEqual([]);
    expect(dom.hasAttribute(ID_STRING)).toBe(false);
    expect(dom.childElementCount).toBe(0);

    // 同一容器可以继续正常创建
    const chart = createChart(dom);
    expect(window.__tcharts_map__[dom.getAttribute(ID_STRING)]).toBe(chart);
  });

  it('已销毁的实例再次挂载容器会抛出明确错误，且不会留下悬空的容器索引', () => {
    const dom = createContainer();
    const chart = createChart(dom);
    chart.destroy();
    const anotherDom = createContainer();

    expect(() => chart.setParentDom(anotherDom)).toThrow('is destroyed');
    expect(() => chart.init('line', anotherDom)).toThrow('is destroyed');
    expect(anotherDom.hasAttribute(ID_STRING)).toBe(false);
    expect(anotherDom.childElementCount).toBe(0);
  });

  it('销毁旧实例时不会移除已归属新实例的容器索引', () => {
    const dom = createContainer();
    const oldChart = createChart(dom);
    const newChart = createChart(dom);
    expect(dom.getAttribute(ID_STRING)).toBe(newChart.instanceId);

    oldChart.destroy();

    expect(dom.getAttribute(ID_STRING)).toBe(newChart.instanceId);
    expect(ChartCore.getInstanceByDom(dom)).toBe(newChart);
  });

  it('多份 bundle 复用同一个 window.__tcharts_map__，互相可查到对方创建的实例', async () => {
    const dom = createContainer();
    const chartFromFirstCopy = createChart(dom);

    // 模拟页面上加载了第二份 bundle：重新求值模块，得到独立的 ChartCore 副本
    vi.resetModules();
    const secondCopy = await import('../src/chart-core');
    const domForSecond = createContainer();
    const chartFromSecondCopy = new secondCopy.ChartCore('line', domForSecond);
    charts.push(chartFromSecondCopy as Chart);

    expect(secondCopy.ChartCore.getInstanceByDom(dom)).toBe(chartFromFirstCopy);
    expect(secondCopy.ChartCore.getInstance(chartFromFirstCopy.instanceId)).toBe(chartFromFirstCopy);
    expect(ChartCore.getInstanceByDom(domForSecond)).toBe(chartFromSecondCopy);
    expect(window.__tcharts_map__[chartFromSecondCopy.instanceId]).toBe(chartFromSecondCopy);
  });

  it('window.__tcharts_map__ 被其他库占用为非对象时，会替换为可用的实例表', async () => {
    const originalMap = window.__tcharts_map__;
    window.__tcharts_map__ = 'occupied by other lib' as any;
    try {
      vi.resetModules();
      const secondCopy = await import('../src/chart-core');

      expect(typeof window.__tcharts_map__).toBe('object');
      const dom = createContainer();
      const chart = new secondCopy.ChartCore('line', dom);
      charts.push(chart as Chart);

      expect(window.__tcharts_map__[chart.instanceId]).toBe(chart);
      expect(secondCopy.ChartCore.getInstanceByDom(dom)).toBe(chart);
    } finally {
      // 后续用例仍使用第一份模块副本，恢复其持有的实例表
      window.__tcharts_map__ = originalMap;
    }
  });

  it('getOptionSnapshot 保留 Date / Map 类型，并支持循环引用', () => {
    const chart = createChart(null);
    // 直接写入合并后的配置，只验证快照本身的行为
    const option: any = {
      series: [{ type: 'line', name: '销量', data: [new Date(0), 1] }],
      extra: new Map([['key', 'value']]),
    };
    option.self = option;
    chart.optionManager.option = option;

    const snapshot = chart.getOptionSnapshot();

    expect(snapshot.self).toBe(snapshot);
    expect(snapshot.series[0].data[0]).toEqual(new Date(0));
    expect(snapshot.series[0].data[0]).not.toBe(option.series[0].data[0]);
    expect(snapshot.extra).toEqual(new Map([['key', 'value']]));
    expect(snapshot.extra).not.toBe(option.extra);
    expect(window.__tcharts_map__[chart.instanceId].optionManager.getOptionSnapshot()).toEqual(snapshot);
  });

  it('未 setOption 时 getOptionSnapshot 返回 undefined', () => {
    const chart = createChart(null);

    expect(chart.getOptionSnapshot()).toBeUndefined();
  });
});

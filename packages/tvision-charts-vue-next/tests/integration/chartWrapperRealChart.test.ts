// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, test } from 'vitest';
import { createApp, h, nextTick, reactive, type App } from 'vue';
import { Chart } from 'tvision-charts';
import Wrapper from '../../src/component';
import {
  createChartWrapperHarness, createLineOptions, getLineValues,
} from '../../../tvision-charts/tests/support/chartWrapperHarness';

describe('Vue 封装与真实 Chart', () => {
  let harness: ReturnType<typeof createChartWrapperHarness>;
  let app: App | undefined;
  let instance: Chart | undefined;

  beforeEach(() => {
    harness = createChartWrapperHarness();
    instance = undefined;
  });
  afterEach(() => {
    try {
      app?.unmount();
      app = undefined;
    } finally {
      harness.dispose();
    }
  });

  function getChart() {
    if (!instance) throw new Error('Vue 封装没有创建 Chart');
    return instance;
  }

  async function mount(state: { options: ReturnType<typeof createLineOptions>; theme: string; chartType: string }) {
    app = createApp({
      render: () => h(Wrapper, {
        ...state, onChartReady: (chart: Chart) => { instance = chart; },
      }),
    });
    app.mount(harness.container);
    await nextTick();
    return getChart();
  }

  test('挂载和更新生成真实系列，卸载清理数据与 Canvas', async () => {
    const state = reactive({ options: createLineOptions(), theme: 'tvision', chartType: 'line' });
    const chart = await mount(state);
    expect(chart).toBeInstanceOf(Chart);
    expect(chart.getSize()).toEqual({ width: 640, height: 400 });
    expect(getLineValues(chart)).toEqual([1, 2]);
    expect(harness.container.querySelectorAll('canvas').length).toBeGreaterThan(0);

    state.options = createLineOptions([3, 4]);
    await nextTick();
    expect(getChart()).toBe(chart);
    expect(getLineValues(chart)).toEqual([3, 4]);

    app!.unmount();
    app = undefined;
    expect(chart.dataContainer.getPipelines()).toEqual([]);
    expect(chart.optionManager.getOption()).toEqual({});
    expect(harness.container.querySelector('canvas')).toBeNull();
  });

  test('仅更新主题时保留实例与系列数据', async () => {
    const state = reactive({ options: createLineOptions(), theme: 'tvision', chartType: 'line' });
    const chart = await mount(state);
    state.theme = 'tvision.dark';
    await nextTick();
    expect(getChart()).toBe(chart);
    expect(chart.themeCache).toBe('tvision.dark');
    expect(getLineValues(chart)).toEqual([1, 2]);
  });

  describe('vue-type-switch-retains-old-chart：切换类型时应重建匹配的实例', () => {
    let verifyDefect: () => void;

    beforeEach(async () => {
      const state = reactive({ options: createLineOptions(), theme: 'tvision', chartType: 'line' });
      const previous = await mount(state);
      expect(getLineValues(previous)).toEqual([1, 2]);
      state.chartType = 'bar';
      await nextTick();
      const current = getChart();
      expect(current.optionManager.getOption()?.series?.[0]?.data).toEqual([1, 2]);
      const observed = current.type;
      verifyDefect = () => {
        expect(observed).toBe('bar');
        expect(current).not.toBe(previous);
      };
    });

    test('场景准备与正常行为', () => {
      expect(verifyDefect).toThrowError(expect.objectContaining({ name: 'AssertionError' }));
    });

    test.fails('目标缺陷断言', () => {
      verifyDefect();
    });
  });
});

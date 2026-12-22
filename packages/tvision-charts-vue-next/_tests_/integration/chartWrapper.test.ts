// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createApp, h, nextTick, reactive, type App } from 'vue';
import { Chart } from 'tvision-charts';
import ChartWrapper from '@tvision-charts-vue-next/src/component';

vi.mock('tvision-charts', () => ({
  Chart: vi.fn(function () {}),
}));

const MockChart = vi.mocked(Chart);

function createChartMock() {
  return { setOption: vi.fn(), destroy: vi.fn() };
}

describe('框架图表封装', () => {
  let container: HTMLDivElement;
  let chart: ReturnType<typeof createChartMock>;
  let app: App | undefined;

  beforeEach(() => {
    container = document.createElement('div');
    document.body.appendChild(container);
    chart = createChartMock();
    MockChart.mockReset();
    MockChart.mockImplementation(function () {
      return chart as unknown as Chart;
    });
  });

  afterEach(() => {
    app?.unmount();
    app = undefined;
    container.remove();
  });

  it('Vue 挂载、更新和卸载时调用图表实例', async () => {
    const state = reactive({ options: { title: { text: '初始' } }, theme: 'tvision' });
    const ready = vi.fn();
    const updated = vi.fn();
    const destroyed = vi.fn();
    app = createApp({
      render: () => h(ChartWrapper, {
        chartType: 'line',
        options: state.options,
        theme: state.theme,
        onChartReady: ready,
        onChartUpdated: updated,
        onChartDestroyed: destroyed,
      }),
    });

    app.mount(container);
    await nextTick();
    expect(MockChart).toHaveBeenCalledTimes(1);
    expect(ready).toHaveBeenCalledTimes(1);
    expect(chart.setOption).toHaveBeenLastCalledWith(state.options, 'tvision');

    state.options = { title: { text: '更新' } };
    state.theme = 'tvision.dark';
    await nextTick();
    expect(chart.setOption).toHaveBeenLastCalledWith(state.options, 'tvision.dark');
    expect(updated).toHaveBeenCalledTimes(1);

    app.unmount();
    app = undefined;
    expect(chart.destroy).toHaveBeenCalledTimes(1);
    expect(destroyed).toHaveBeenCalledTimes(1);
  });
});

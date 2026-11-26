jest.mock('tvision-charts', () => ({ Chart: jest.fn() }));

import React from 'react';
import ReactDOM from 'react-dom';
import { createApp, h, nextTick, reactive } from 'vue';
import { Chart } from 'tvision-charts';
import ReactChart from '../../../packages/tvision-charts-react/src/component';
import VueChart from '../../../packages/tvision-charts-vue-next/src/component';

const MockChart = Chart as jest.MockedClass<typeof Chart>;

describe('框架图表封装', () => {
  let container: HTMLDivElement;
  let chart: { setOption: jest.Mock; destroy: jest.Mock };

  beforeEach(() => {
    container = document.createElement('div');
    document.body.appendChild(container);
    chart = { setOption: jest.fn(), destroy: jest.fn() };
    MockChart.mockReset();
    MockChart.mockImplementation(() => chart as unknown as Chart);
  });

  afterEach(() => {
    container.remove();
  });

  it('React 挂载、更新和卸载时调用图表实例', () => {
    const options = { title: { text: '初始' } };
    const updatedOptions = { title: { text: '更新' } };
    const ready = jest.fn();
    const updated = jest.fn();
    const destroyed = jest.fn();
    const render = (value: typeof options, theme: string) => ReactDOM.render(
      React.createElement(ReactChart, {
        chartType: 'line',
        options: value,
        theme,
        onChartReady: ready,
        onChartUpdated: updated,
        onChartDestroyed: destroyed,
      }),
      container,
    );

    render(options, 'tvision');
    expect(MockChart).toHaveBeenCalledTimes(1);
    expect(ready).toHaveBeenCalledTimes(1);
    expect(chart.setOption).toHaveBeenLastCalledWith(options, 'tvision');

    render(updatedOptions, 'tvision.dark');
    expect(chart.setOption).toHaveBeenLastCalledWith(updatedOptions, 'tvision.dark');
    expect(updated).toHaveBeenCalledTimes(1);

    ReactDOM.unmountComponentAtNode(container);
    expect(chart.destroy).toHaveBeenCalledTimes(1);
    expect(destroyed).toHaveBeenCalledTimes(1);
  });

  it('Vue 挂载、更新和卸载时调用图表实例', async () => {
    const state = reactive({ options: { title: { text: '初始' } }, theme: 'tvision' });
    const ready = jest.fn();
    const updated = jest.fn();
    const destroyed = jest.fn();
    const app = createApp({
      render: () => h(VueChart, {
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
    expect(chart.destroy).toHaveBeenCalledTimes(1);
    expect(destroyed).toHaveBeenCalledTimes(1);
  });
});

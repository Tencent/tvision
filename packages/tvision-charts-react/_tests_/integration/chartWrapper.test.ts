// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import React from 'react';
import ReactDOM from 'react-dom';
import { Chart } from 'tvision-charts';
import ChartWrapper from '@tvision-charts-react/src/component';

vi.mock('tvision-charts', () => ({
  Chart: vi.fn(function () {}),
}));

const MockChart = vi.mocked(Chart);

function createChartMock() {
  return {
    setOption: vi.fn<Chart['setOption']>(),
    destroy: vi.fn<Chart['destroy']>(),
  } satisfies Pick<Chart, 'setOption' | 'destroy'>;
}

describe('框架图表封装', () => {
  let container: HTMLDivElement;
  let chart: ReturnType<typeof createChartMock>;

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
    ReactDOM.unmountComponentAtNode(container);
    container.remove();
  });

  it('React 挂载、更新和卸载时调用图表实例', () => {
    const options = { title: { text: '初始' } };
    const updatedOptions = { title: { text: '更新' } };
    const ready = vi.fn();
    const updated = vi.fn();
    const destroyed = vi.fn();
    const render = (value: typeof options, theme: string) => ReactDOM.render(
      React.createElement(ChartWrapper, {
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
    expect(MockChart).toHaveBeenCalledWith('line', container.firstElementChild);
    expect(MockChart.mock.calls[0][1]).toBe(container.firstElementChild);
    expect(ready).toHaveBeenCalledTimes(1);
    expect(ready).toHaveBeenCalledWith(chart);
    expect(ready.mock.calls[0][0]).toBe(chart);
    expect(updated).not.toHaveBeenCalled();
    expect(chart.setOption).toHaveBeenLastCalledWith(options, 'tvision');

    render(updatedOptions, 'tvision');
    expect(chart.setOption).toHaveBeenLastCalledWith(updatedOptions, 'tvision');
    expect(updated).toHaveBeenCalledTimes(1);
    expect(updated).toHaveBeenLastCalledWith(chart);
    expect(updated.mock.lastCall?.[0]).toBe(chart);

    render(updatedOptions, 'tvision.dark');
    expect(chart.setOption).toHaveBeenLastCalledWith(updatedOptions, 'tvision.dark');
    expect(updated).toHaveBeenCalledTimes(2);
    expect(updated).toHaveBeenLastCalledWith(chart);
    expect(updated.mock.lastCall?.[0]).toBe(chart);
    expect(chart.setOption).toHaveBeenCalledTimes(3);
    expect(MockChart).toHaveBeenCalledTimes(1);

    ReactDOM.unmountComponentAtNode(container);
    expect(chart.destroy).toHaveBeenCalledTimes(1);
    expect(destroyed).toHaveBeenCalledTimes(1);
    expect(destroyed).toHaveBeenCalledWith();
  });
});

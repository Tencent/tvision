// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, test } from 'vitest';
import React from 'react';
import ReactDOM from 'react-dom';
import { Chart } from 'tvision-charts';
import Wrapper from '../../src/component';
import {
  createChartWrapperHarness, createLineOptions, getLineValues,
} from '../../../tvision-charts/tests/support/chartWrapperHarness';

describe('React 封装与真实 Chart', () => {
  let harness: ReturnType<typeof createChartWrapperHarness>;
  let instance: Chart | undefined;

  beforeEach(() => {
    harness = createChartWrapperHarness();
    instance = undefined;
  });
  afterEach(() => {
    try {
      ReactDOM.unmountComponentAtNode(harness.container);
    } finally {
      harness.dispose();
    }
  });

  function render(options: ReturnType<typeof createLineOptions>, theme = 'tvision', chartType = 'line') {
    ReactDOM.render(React.createElement(Wrapper, {
      chartType, options, theme, onChartReady: (chart: Chart) => { instance = chart; },
    }), harness.container);
    if (!instance) throw new Error('React 封装没有创建 Chart');
    return instance;
  }

  test('挂载和更新生成真实系列，卸载清理数据与 Canvas', () => {
    const chart = render(createLineOptions());
    expect(chart).toBeInstanceOf(Chart);
    expect(chart.getSize()).toEqual({ width: 640, height: 400 });
    expect(getLineValues(chart)).toEqual([1, 2]);
    expect(harness.container.querySelectorAll('canvas').length).toBeGreaterThan(0);

    expect(render(createLineOptions([3, 4]))).toBe(chart);
    expect(getLineValues(chart)).toEqual([3, 4]);

    ReactDOM.unmountComponentAtNode(harness.container);
    expect(chart.dataContainer.getPipelines()).toEqual([]);
    expect(chart.optionManager.getOption()).toEqual({});
    expect(harness.container.querySelector('canvas')).toBeNull();
  });

  test('仅更新主题时保留实例与系列数据', () => {
    const options = createLineOptions();
    const chart = render(options);
    expect(render(options, 'tvision.dark')).toBe(chart);
    expect(chart.themeCache).toBe('tvision.dark');
    expect(getLineValues(chart)).toEqual([1, 2]);
  });

  describe('react-type-switch-loses-options：仅切换类型时新实例应接收原 options', () => {
    let verifyDefect: () => void;

    beforeEach(() => {
      const options = createLineOptions();
      const previous = render(options);
      expect(getLineValues(previous)).toEqual([1, 2]);
      const current = render(options, 'tvision', 'bar');
      expect(current).not.toBe(previous);
      expect(current.type).toBe('bar');
      const observed = current.optionManager.getOption()?.series?.[0]?.data;
      verifyDefect = () => {
        expect(observed).toEqual([1, 2]);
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

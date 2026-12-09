// @vitest-environment jsdom
import { describe, expect, test, vi, beforeEach } from 'vitest';
import type { ChartCore } from '../../../chart-core';
import ChartScatterComponent from '../chartScatterComponent';
import { getTranslateMatrix } from '../../../utils/matrixUtil';

const coordinateRect = { x: 0, y: 0, width: 100, height: 100 };
const series = { data: [[150, 150]], name: 'Scatter', xAxisIndex: 1, yAxisIndex: 2 };

function createContext() {
  return {
    save: vi.fn(), restore: vi.fn(), beginPath: vi.fn(), closePath: vi.fn(),
    moveTo: vi.fn(), lineTo: vi.fn(), clip: vi.fn(), arc: vi.fn(), fill: vi.fn(),
  };
}

describe('ChartScatterComponent', () => {
  test('空系列不产生图元，有效系列保留轴、主题颜色和图表尺寸', () => {
    const component = new ChartScatterComponent();
    const chart = {};
    expect(component.getHandleType()).toBe('scatter');
    expect(component.createChart(null, { data: [] }, null)).toBeUndefined();
    const pipeline = component.createChart(null, series, null, {
      chart, color: 'red', width: 200, height: 100,
    });
    expect(pipeline.getXAxisIndex()).toBe(1);
    expect(pipeline.getYAxisIndex()).toBe(2);
    expect(pipeline.getColor()).toBe('red');
    expect(pipeline.isAnimation()).toBe(false);
    expect(pipeline).toMatchObject({ chart, width: 200, height: 100 });
  });

  test('仅转换散点系列，并使用系列对应的坐标轴矩阵', () => {
    const component = new ChartScatterComponent();
    const dispatchPropertyChangeEvent = vi.fn();
    const pipeline = component.createChart(null, series, { dispatchPropertyChangeEvent });
    const unrelated = { setMatrix: vi.fn() };
    const getCoordinateInfo = vi.fn(() => ({
      transformMatrix: getTranslateMatrix(-10, -20), startIndex: 0, endIndex: 0, rect: coordinateRect,
    }));
    const chart = {
      optionManager: { getFromOption: () => [series] },
      dataContainer: { getPipelines: () => [unrelated, pipeline] },
      getCoordinateInfo,
    };

    component.transformChart(chart as unknown as ChartCore);

    expect(getCoordinateInfo).toHaveBeenCalledExactlyOnceWith(1, 2);
    expect(unrelated.setMatrix).not.toHaveBeenCalled();
    expect(dispatchPropertyChangeEvent).toHaveBeenCalledWith(expect.objectContaining({ type: 'matrix' }));
    expect(pipeline.getPointInfoList()[0].getPoint()).toEqual({ x: 140, y: 130 });
  });

  test('没有绘图区时直接绘制散点', () => {
    const component = new ChartScatterComponent();
    const pipeline = component.createChart(null, series, null, { color: 'red' });
    pipeline.calculatePointInfo();
    const ctx = createContext();

    component.drawOneChart({ pipeline, canvasContext: ctx as unknown as CanvasRenderingContext2D, chart: undefined });

    expect(ctx.arc).toHaveBeenCalledOnce();
    expect(ctx.clip).not.toHaveBeenCalled();
  });

  describe('[scatter-plot-clipping] 有坐标轴绘图区时先裁剪再绘制散点', () => {
    let verifyDefect: () => void;

    beforeEach(() => {
      const component = new ChartScatterComponent();
      const pipeline = component.createChart(null, series, null, { color: 'red' });
      pipeline.calculatePointInfo();
      const ctx = createContext();
      const chart = { coordinateControl: { coordinate: { getCoordinateRect: () => coordinateRect } } };

      component.drawOneChart({
        pipeline,
        canvasContext: ctx as unknown as CanvasRenderingContext2D,
        chart: chart as unknown as ChartCore,
      });

      expect(ctx.arc).toHaveBeenCalledOnce();
      const observed = ctx.clip;
      verifyDefect = () => {
        expect(observed).toHaveBeenCalledBefore(ctx.arc);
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

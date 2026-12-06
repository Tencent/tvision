import type { BarSeriesOption } from '../../src/export/series/bar';
import type { LineSeriesOption } from '../../src/export/series/line';
import EventHandler from '../../src/event/EventHandler';
import type Rect from '../../src/interface/Rect';
import { OptionManager } from '../../src/option/optionManager';
import { createCanvasContext } from './chartHarness';

export function createCartesianDrawingHarness(
  series: Array<BarSeriesOption | LineSeriesOption>,
  categories: string[],
  rect: Rect,
  horizontal = false,
) {
  const category = { type: 'category', data: categories };
  const value = { type: 'value' };
  const optionManager = new OptionManager();
  optionManager.setOption({
    animation: false,
    xAxis: horizontal ? value : category,
    yAxis: horizontal ? category : value,
    series,
  }, 'tvision');

  const categoryAxis = {
    axisParam: category,
    isValueAxis: () => false,
    getAxisParam: () => category,
  };
  const valueAxis = {
    isValueAxis: () => true,
    getAxisParam: () => value,
    getFromAxisParam: (_path: string, fallback: unknown) => fallback,
    getScaleInfo: () => ({ minSupport: -20, maxSupport: 20 }),
    computeThresholdArray: () => [],
  };
  const coordinate = {
    getVerticalAxisByIndex: () => (horizontal ? categoryAxis : valueAxis),
    getHorizontalAxisByIndex: () => (horizontal ? valueAxis : categoryAxis),
    getCoordinateRect: () => rect,
  };

  return {
    chart: { coordinateControl: { coordinate } },
    context: createCanvasContext(),
    eventHandler: new EventHandler(),
    optionManager,
  };
}

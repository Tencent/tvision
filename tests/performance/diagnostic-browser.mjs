import Chart from '../../packages/tvision-charts/src/chart';
import ChartLine from '../../packages/tvision-charts/src/widget/chartLine/chartLine';
import EventHandler from '../../packages/tvision-charts/src/event/EventHandler';
import { representative, stress } from './scenarios.mjs';
import './browser.mjs';

const scenarios = { ...representative, ...stress };
const id = window.renderDiagnosticScenario ?? 'line-1000000-unsampled';
let iteration = 0;
let phase = 'firstDraw';
let active = false;
let activeLineDraw = false;
const report = (stage, state, elapsedMs, details = {}) => console.info('TVISION_DIAGNOSTIC ' + JSON.stringify({
  iteration, stage, state, elapsedMs, browserMs: performance.now(), ...details,
}));

function timed(target, method, stage, enabled = () => true) {
  const original = target[method];
  target[method] = function (...args) {
    if (!active || !enabled(this)) return original.apply(this, args);
    const name = typeof stage === 'function' ? stage(this) : stage;
    report(name, 'start');
    const start = performance.now();
    try {
      return original.apply(this, args);
    } finally {
      report(name, 'end', performance.now() - start);
    }
  };
}

timed(scenarios[id], 'options', 'dataPreparation');
timed(EventHandler.prototype, 'batchRun', handler =>
  phase + '.events.' + Object.keys(handler.batchEventMap ?? {}).join(','));
timed(Chart.prototype, 'handleXAxisChange', () => phase + '.axisUpdate');
timed(Chart.prototype, 'transformChart', () => phase + '.transform');
timed(Chart.prototype, 'setOption', 'configuration');
timed(Chart.prototype, 'draw', () => phase + '.canvas', chart => chart.dataContainer.isDirty());
const trackedDraw = Chart.prototype.draw;
Chart.prototype.draw = function (...args) {
  const result = trackedDraw.apply(this, args);
  if (active && phase === 'zoomRedraw') {
    const line = this.dataContainer.getPipelines().find(item => item instanceof ChartLine);
    const coordinate = this.getCoordinateInfo(0, 0);
    if (line) report('zoomRedraw.frameState', 'end', undefined, {
      matrixMatches: JSON.stringify(line.getMatrix()) === JSON.stringify(coordinate.transformMatrix),
      range: [line.startIndex, line.endIndex],
      desiredRange: [coordinate.startIndex, coordinate.endIndex],
      pending: Object.keys(this.eventHandler.batchEventMap ?? {}),
    });
  }
  return result;
};
timed(Chart.prototype, 'refreshPipeline', () => phase + '.pipeline');
timed(ChartLine.prototype, 'draw', () => phase + '.lineDraw');
timed(ChartLine.prototype, 'drawAfter', () => phase + '.lineOverlays');
const drawLine = ChartLine.prototype.draw;
ChartLine.prototype.draw = function (...args) {
  activeLineDraw = active;
  try {
    return drawLine.apply(this, args);
  } finally {
    activeLineDraw = false;
  }
};
timed(CanvasRenderingContext2D.prototype, 'stroke', () => phase + '.lineStroke', () => activeLineDraw);
timed(CanvasRenderingContext2D.prototype, 'drawImage', () => phase + '.canvasComposite');
timed(CanvasRenderingContext2D.prototype, 'getImageData', () => phase + '.pixelReadback');
const changeProgress = Chart.prototype.changeProgress;
Chart.prototype.changeProgress = function (...args) {
  if (!active) return changeProgress.apply(this, args);
  phase = 'zoomRedraw';
  report(phase, 'start');
  return changeProgress.apply(this, args);
};

window.runRenderDiagnostic = async () => {
  iteration++;
  phase = 'firstDraw';
  active = true;
  try {
    return await window.runRenderBenchmark(id);
  } finally {
    active = false;
  }
};

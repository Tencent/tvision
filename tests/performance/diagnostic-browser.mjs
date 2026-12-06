import Chart from '../../packages/tvision-charts/src/chart';
import ChartLine from '../../packages/tvision-charts/src/widget/chartLine/chartLine';
import { stress } from './scenarios.mjs';
import './browser.mjs';

const id = 'line-1000000-unsampled';
let phase = 'firstDraw';
let active = false;
let activeLineDraw = false;
const report = (stage, state, elapsedMs) => console.info('TVISION_DIAGNOSTIC ' + JSON.stringify({
  stage, state, elapsedMs, browserMs: performance.now(),
}));

function timed(target, method, stage, enabled = () => true) {
  const original = target[method];
  target[method] = function (...args) {
    if (!active || !enabled(this)) return original.apply(this, args);
    const name = typeof stage === 'function' ? stage() : stage;
    report(name, 'start');
    const start = performance.now();
    try {
      return original.apply(this, args);
    } finally {
      report(name, 'end', performance.now() - start);
    }
  };
}

timed(stress[id], 'options', 'dataPreparation');
timed(Chart.prototype, 'setOption', 'configuration');
timed(Chart.prototype, 'draw', () => phase + '.canvas', chart => chart.dataContainer.isDirty());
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
  phase = 'firstDraw';
  active = true;
  try {
    return await window.runRenderBenchmark(id);
  } finally {
    active = false;
  }
};

import Chart from '../../packages/tvision-charts/src/chart';
import { stress } from './scenarios.mjs';
const segmentExperiment = globalThis.segmentTuning = { tilePixels: 8, batches: [] };

const fixture = stress['line-1000000-unsampled'];
const container = document.getElementById('chart');
const frame = () => new Promise(resolve => requestAnimationFrame(resolve));
const mark = (phase, event, details = {}) => {
  console.info('TVISION_AB ' + JSON.stringify({ phase, event, at: performance.now(), ...details }));
};

function coloredPixels(data) {
  let count = 0;
  for (let i = 0; i < data.length; i += 4) {
    const min = Math.min(data[i], data[i + 1], data[i + 2]);
    const max = Math.max(data[i], data[i + 1], data[i + 2]);
    if (data[i + 3] >= 48 && max - min >= 24) count++;
  }
  return count;
}

function pixels(canvas) {
  return canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height);
}

function encodePixels(data) {
  let bytes = '';
  for (let offset = 0; offset < data.length; offset += 8192) {
    bytes += String.fromCharCode(...data.subarray(offset, offset + 8192));
  }
  return btoa(bytes);
}

async function fingerprint({ width, height, data }) {
  const buffer = await crypto.subtle.digest('SHA-256', data);
  return { width, height, sha256: Array.from(new Uint8Array(buffer), byte => byte.toString(16).padStart(2, '0')).join('') };
}

async function measureDraw(chart, phase, action) {
  const original = chart.draw;
  let result;
  let middle;
  let drawMs = 0;
  let pixelValidationMs = 0;
  const started = performance.now();
  chart.draw = function (...args) {
    if (result || !chart.dataContainer.isDirty()) return original.apply(this, args);
    mark(phase, 'drawStart');
    segmentExperiment.batches = [];
    const drawStart = performance.now();
    const returned = original.apply(this, args);
    const drawn = performance.now();
    drawMs += drawn - drawStart;
    const segments = segmentExperiment.batches;
    mark(phase, 'drawEnd', { drawMs, segments });
    mark(phase, 'pixelStart');
    const pixelStart = performance.now();
    middle = pixels(chart.middleCanvas);
    const colored = coloredPixels(middle.data);
    const validated = performance.now();
    pixelValidationMs += validated - pixelStart;
    mark(phase, 'pixelEnd', { pixelValidationMs, colored });
    if (colored >= 16) {
      result = { drawMs, drawingReturnedMs: drawn - started, pixelValidationMs, validatedMs: validated - started, colored, segments };
    }
    return returned;
  };
  try {
    mark(phase, 'actionStart');
    action();
    while (!result) {
      if (performance.now() - started > 20_000) throw new Error(`${phase}: no valid chart pixels`);
      await frame();
    }
    // Capture all three chart layers. Reuse the pixels timed above for the middle layer.
    const layers = await Promise.all([
      fingerprint(pixels(chart.bottomCanvas)), fingerprint(middle), fingerprint(pixels(chart.topCanvas)),
    ]);
    await frame();
    mark(phase, 'complete', result);
    return { ...result, layers, rgba: encodePixels(middle.data) };
  } finally {
    chart.draw = original;
  }
}

window.runOfflineCanvasAB = async tilePixels => {
  segmentExperiment.tilePixels = tilePixels;
  const started = performance.now();
  const options = { ...fixture.options(), animation: false, useOfflineCanvas: true };
  if (options.series[0].sampling !== false || options.series[0].data.length !== 1_000_000) throw new Error('Unexpected fixture');
  const dataMs = performance.now() - started;
  const chart = new Chart(fixture.type, container);
  try {
    const first = await measureDraw(chart, 'first', () => {
      chart.setOption(options, 'tvision');
      if (chart.optionManager.getFromOption('useOfflineCanvas') !== true) throw new Error('Canvas mode was not applied');
    });
    fixture.verify(chart);
    const zoom = await measureDraw(chart, 'zoom', () => fixture.interact(chart));
    fixture.verifyInteraction(chart);
    if ((!first.segments.some(batch => batch.vertices === 1_000_000 && batch.strokes > 1)
      || !zoom.segments.some(batch => batch.strokes > 1))) throw new Error('The unsampled path was not segmented in both phases');
    if (first.layers[1].sha256 === zoom.layers[1].sha256) throw new Error('Zoom did not change the chart pixels');
    return { dataMs, first, zoom };
  } finally {
    chart.destroy();
    container.replaceChildren();
  }
};

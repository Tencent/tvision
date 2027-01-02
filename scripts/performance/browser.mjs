import Chart from 'src/chart';
import { prepareUpdate } from './operations.mjs';
import { representative, stress, manualStress } from './scenarios.mjs';

const container = document.getElementById('chart');
const scenarios = { ...representative, ...stress, ...manualStress };
const nextFrame = () => new Promise(resolve => requestAnimationFrame(resolve));

function hasChartPixels(canvas) {
  if (!canvas?.width || !canvas.height) return false;
  const pixels = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data;
  let colored = 0;
  for (let i = 0; i < pixels.length; i += 4) {
    const min = Math.min(pixels[i], pixels[i + 1], pixels[i + 2]);
    const max = Math.max(pixels[i], pixels[i + 1], pixels[i + 2]);
    if (pixels[i + 3] >= 48 && max - min >= 24 && ++colored >= 16) return true;
  }
  return false;
}

async function measureDraw(chart, action, verifyPixels, isReady = () => true, start = performance.now()) {
  const originalDraw = chart.draw;
  let measurement;
  let drawCount = 0;
  let drawMs = 0;
  let actionMs;
  let lastDrawMs;

  chart.draw = function (...args) {
    const dirty = chart.dataContainer.isDirty() || chart.network?.scrollView.isNeedRepaint();
    const beforeDraw = performance.now();
    const result = originalDraw.apply(this, args);
    if (!dirty) return result;
    drawCount++;
    const afterDraw = performance.now();
    lastDrawMs = afterDraw - start;
    if (measurement) return result;
    drawMs += afterDraw - beforeDraw;
    if (isReady() && (!verifyPixels || hasChartPixels(chart.middleCanvas))) {
      measurement = { drawMs, firstDrawMs: afterDraw - start };
    }
    return result;
  };

  try {
    action();
    actionMs = performance.now() - start;
    // Keep the first valid frame timestamp, but drain queued axis work before
    // starting a new operation so its draws cannot leak into the next count.
    const pendingAxis = () => {
      const pending = chart.eventHandler.batchEventMap;
      return pending.xAxisChange || pending.coordinateChange;
    };
    while (!measurement || pendingAxis()) {
      if (performance.now() - start > 20_000) throw new Error('Timeout waiting for Canvas draw');
      await nextFrame();
    }
    // Freeze before the spacer frame so ongoing animations cannot add a draw.
    const result = { ...measurement, actionMs, lastDrawMs, drawCount };
    await nextFrame();
    return result;
  } finally {
    chart.draw = originalDraw;
  }
}

// All six instances must paint before a dashboard update is complete.
async function measureGrid(scenario) {
  const charts = [];
  try {
    for (let i = 0; i < scenario.load; i++) {
      const cell = document.createElement('div');
      cell.style.cssText = 'position:absolute;width:320px;height:270px;left:' + (i % 3 * 320) +
        'px;top:' + (Math.floor(i / 3) * 270) + 'px';
      container.append(cell);
      charts.push(new Chart(scenario.type, cell));
    }
    const times = [];
    let drawMs;
    let drawCount = 0;
    for (let tick = 0; tick <= scenario.updates; tick++) {
      const options = charts.map((_, i) => ({ ...scenario.options(i, tick), animation: false }));
      const start = performance.now();
      const completed = await Promise.allSettled(charts.map((chart, i) => measureDraw(
        chart, () => chart.setOption(options[i], 'tvision'), true, undefined, start,
      )));
      // Wait for every draw hook to be restored before destroying a failed batch.
      const failure = completed.find(item => item.status === 'rejected');
      if (failure) throw failure.reason;
      const batch = completed.map(item => item.value);
      times.push(Math.max(...batch.map(item => item.firstDrawMs)));
      if (tick) drawCount = Math.max(drawCount, ...batch.map(item => item.drawCount));
      if (!tick) drawMs = batch.reduce((sum, item) => sum + item.drawMs, 0);
    }
    return { firstDrawMs: times[0], drawMs, drawCount, updateMs: Math.max(...times.slice(1)) };
  } finally {
    for (const chart of charts) chart.destroy();
    container.replaceChildren();
  }
}

window.runRenderBenchmark = async id => {
  const scenario = scenarios[id];
  if (scenario.updates) return measureGrid(scenario);
  scenario.register?.(Chart);
  const prepStart = performance.now();
  const options = { ...scenario.options(), animation: false };
  const graph = scenario.graph?.();
  const dataMs = performance.now() - prepStart;
  const chart = new Chart(scenario.type, container);

  try {
    if (graph) {
      chart.setOption(options, 'tvision');
      await nextFrame();
      await nextFrame();
    }
    const first = await measureDraw(chart, () => {
      if (graph) chart.network.add(graph);
      else chart.setOption(options, 'tvision');
    }, true);
    if (!chart.dataContainer.getPipelines().length) throw new Error('图表没有生成渲染节点');
    scenario.verify?.(chart);

    const metrics = { dataMs, actionMs: first.actionMs, firstDrawMs: first.firstDrawMs, drawMs: first.drawMs };
    const regular = Object.hasOwn(representative, id);
    if (regular) {
      metrics.firstDrawCount = first.drawCount;
      const update = prepareUpdate(scenario, chart);
      const result = await measureDraw(chart, update.apply, true);
      update.verify();
      metrics.updateMs = result.lastDrawMs;
      metrics.updateDrawCount = result.drawCount;
    } else {
      metrics.drawCount = first.drawCount;
    }
    if (scenario.replacement) {
      const next = { ...scenario.replacement(), animation: false };
      const data = next.series[0].data;
      const update = await measureDraw(chart, () => chart.setOption(next, 'tvision'), true);
      const line = chart.dataContainer.getPipelines().find(item => item.valueArray?.length === data.length);
      if (!line || !data.every((value, i) => value === line.valueArray[i])) {
        throw new Error('全量更新后折线数据不一致');
      }
      metrics.updateMs = update.firstDrawMs;
      metrics.drawCount = update.drawCount;
    }
    if (regular || scenario.widths) {
      const resizes = [];
      for (const width of scenario.widths ?? [480, 960]) {
        const resize = await measureDraw(chart, () => {
          container.style.width = width + 'px';
          chart.resize();
        }, true, () => chart.middleCanvas.width === width && !chart.eventHandler.batchEventMap.sizeChange
          && (scenario.isInteractionReady?.(chart) ?? true));
        scenario.verify?.(chart);
        resizes.push(resize);
      }
      metrics.resizeMs = Math.max(...resizes.map(row => regular ? row.lastDrawMs : row.firstDrawMs));
      metrics[regular ? 'resizeDrawCount' : 'drawCount'] = Math.max(...resizes.map(row => row.drawCount));
    }
    if (scenario.interact) {
      if (scenario.settleBeforeInteraction) {
        await nextFrame();
        await nextFrame();
      }
      let interaction;
      const update = await measureDraw(
        chart,
        () => { interaction = scenario.interact(chart); },
        true,
        () => scenario.isInteractionReady?.(chart) ?? true,
      );
      scenario.verifyInteraction?.(chart, interaction);
      metrics.interactionMs = regular ? update.lastDrawMs : update.firstDrawMs;
      metrics[regular ? 'interactionDrawCount' : 'drawCount'] = update.drawCount;
    }
    return metrics;
  } finally {
    chart.destroy();
    container.style.removeProperty('width');
    container.replaceChildren();
  }
};

window.renderBenchmarkScenarios = {
  representative: Object.keys(representative),
  stress: Object.keys(stress),
  manualStress: Object.keys(manualStress),
};

window.renderBenchmarkLoads = Object.fromEntries(
  Object.entries(scenarios).map(([id, scenario]) => [id, scenario.load]),
);

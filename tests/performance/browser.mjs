import Chart from '../../packages/tvision-charts/src/chart';
import { representative, stress } from './scenarios.mjs';

const container = document.getElementById('chart');
const scenarios = { ...representative, ...stress };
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

async function measureDraw(chart, action, verifyPixels, isReady = () => true) {
  const originalDraw = chart.draw;
  let measurement;
  let drawMs = 0;
  let actionMs;
  const start = performance.now();

  chart.draw = function (...args) {
    const dirty = chart.dataContainer.isDirty() || chart.network?.scrollView.isNeedRepaint();
    const beforeDraw = performance.now();
    const result = originalDraw.apply(this, args);
    if (!dirty || measurement) return result;
    const afterDraw = performance.now();
    drawMs += afterDraw - beforeDraw;
    if (isReady() && (!verifyPixels || hasChartPixels(chart.middleCanvas))) {
      measurement = { drawMs, firstDrawMs: afterDraw - start };
    }
    return result;
  };

  try {
    action();
    actionMs = performance.now() - start;
    while (!measurement) {
      if (performance.now() - start > 20_000) throw new Error('等待有效的 Canvas 绘制超时');
      await nextFrame();
    }
    // Wait for a rendering opportunity before starting the next phase.
    await nextFrame();
    return { ...measurement, actionMs };
  } finally {
    chart.draw = originalDraw;
  }
}

window.runRenderBenchmark = async id => {
  const scenario = scenarios[id];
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
      metrics.interactionMs = update.firstDrawMs;
    }
    return metrics;
  } finally {
    chart.destroy();
    container.replaceChildren();
  }
};

window.renderBenchmarkScenarios = { representative: Object.keys(representative), stress: Object.keys(stress) };

window.renderBenchmarkInteractions = Object.fromEntries(Object.entries(scenarios).map(([id, scenario]) => [
  id,
  {
    applicable: typeof scenario.interact === 'function',
    reason: scenario.interact ? undefined : id === 'scatter-points'
      ? '双数值轴散点图当前不支持 dataZoom'
      : '当前组件没有适用的缩放接口',
  },
]));

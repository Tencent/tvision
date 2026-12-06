import { availableParallelism, cpus, release } from 'node:os';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { isDeepStrictEqual } from 'node:util';
import { chromium } from 'playwright-core';
import { build } from 'vite';

const timeoutMs = 30_000;
const rounds = 4;
const folder = fileURLToPath(new URL('./', import.meta.url));
const output = await mkdtemp(path.join(tmpdir(), 'tvision-canvas-ab-'));
const reports = path.resolve('test-results/segmented-line-ab');
const url = 'http://127.0.0.1:48764';
const viewport = { width: 960, height: 540 };

async function runArm(context, round, segmented) {
  const page = await context.newPage();
  const events = [];
  const errors = [];
  const prefix = 'TVISION_AB ';
  page.on('console', message => {
    if (message.text().startsWith(prefix)) events.push(JSON.parse(message.text().slice(prefix.length)));
  });
  page.on('pageerror', error => errors.push(error.message));
  const arm = { round, segmented, events };
  let timer;
  try {
    await page.goto(url);
    await page.waitForFunction(() => window.runOfflineCanvasAB);
    const began = performance.now();
    try {
      arm.metrics = await Promise.race([
        page.evaluate(mode => window.runOfflineCanvasAB(mode), segmented),
        new Promise((_, reject) => {
          timer = setTimeout(() => reject(new Error('Browser case exceeded 30 seconds')), timeoutMs);
        }),
      ]);
    } finally {
      arm.wallMs = performance.now() - began;
    }
    if (errors.length) throw new Error(errors.join('; '));
  } catch (error) {
    arm.error = error.message;
  } finally {
    clearTimeout(timer);
    await page.close();
  }
  return arm;
}

function comparePixels(control, experiment) {
  const { width, height } = experiment.layers[1];
  const original = Buffer.from(control.rgba, 'base64');
  const changed = Buffer.from(experiment.rgba, 'base64');
  if (original.length !== changed.length || changed.length !== width * height * 4) {
    throw new Error('Incompatible pixel buffers');
  }
  const seamColumns = new Set(experiment.segments.flatMap(batch =>
    batch.seams.flatMap(x => [x - 2, x - 1, x, x + 1])).filter(x => x >= 0 && x < width));
  let differentPixels = 0;
  let differentSeamPixels = 0;
  let maxChannelDelta = 0;
  for (let offset = 0; offset < original.length; offset += 4) {
    const delta = Math.max(...[0, 1, 2, 3].map(i => Math.abs(original[offset + i] - changed[offset + i])));
    if (!delta) continue;
    differentPixels++;
    if (seamColumns.has((offset / 4) % width)) differentSeamPixels++;
    maxChannelDelta = Math.max(maxChannelDelta, delta);
  }
  return {
    layersMatch: isDeepStrictEqual(control.layers, experiment.layers),
    differentPixels,
    totalPixels: width * height,
    differentSeamPixels,
    seamPixels: seamColumns.size * height,
    maxChannelDelta,
  };
}

let browser;
try {
  const bundle = await build({
    configFile: false, root: folder, publicDir: false, logLevel: 'error',
    resolve: { alias: { src: path.join(folder, '../../packages/tvision-charts/src') } },
    plugins: [{
      name: 'segmented-line-fixture',
      enforce: 'pre',
      transformIndexHtml: { order: 'pre', handler: html => html.replace('./browser.mjs', './offline-canvas-ab-browser.mjs') },
      transform(code, id) {
        if (!id.endsWith('/src/utils/drawUtil.ts')) return;
        const signature = /(export function drawLinesByPointInfo\([\s\S]*?\n\) \{\n)/;
        if (!signature.test(code)) throw new Error('Could not locate the line drawing primitive');
        const helper = JSON.stringify(path.join(folder, 'segmented-line.mjs'));
        const hook = `  if (segmentedStroke(ctx, pointInfoList, validRect, lineWidth, !lineDash && !symbol && !isVisualMap,
    (points, clip) => drawLinesByPointInfo(ctx, points, color, lineWidth, lineDash, clip, opacity, symbol,
      isVisualMap, pieces, matrix, dimension, outOfRangeColor, startIndex))) return;
`;
        return `import { segmentedStroke } from ${helper};\n` + code.replace(signature, (_, start) => start + hook);
      },
    }],
    build: { outDir: output, reportCompressedSize: false },
  });
  const assets = new Set(['index.html', ...(Array.isArray(bundle) ? bundle : [bundle])
    .flatMap(item => item.output.map(asset => asset.fileName))]);
  browser = await chromium.launch(process.env.PERF_CHROME_PATH
    ? { executablePath: process.env.PERF_CHROME_PATH }
    : { channel: 'chrome' });
  const context = await browser.newContext({ viewport, deviceScaleFactor: 1 });
  await context.route('**/*', async route => {
    const request = new URL(route.request().url());
    const file = request.pathname.slice(1) || 'index.html';
    if (request.origin !== url || !assets.has(file)) return route.abort();
    await route.fulfill({ path: path.join(output, file) });
  });
  const report = {
    chrome: browser.version(), cpu: cpus()[0].model, logicalCpus: availableParallelism(),
    os: release(), viewport, timeoutMs, rounds: [],
  };
  await mkdir(reports, { recursive: true });
  for (let index = 0; index < rounds; index++) {
    const pair = [];
    for (const mode of index % 2 === 0 ? [false, true] : [true, false]) {
      pair.push(await runArm(context, index + 1, mode));
    }
    const comparable = pair.every(arm => arm.metrics && !arm.error);
    const [control, experiment] = [...pair].sort((a, b) => Number(a.segmented) - Number(b.segmented));
    const pixels = Object.fromEntries(['first', 'zoom'].map(phase => [
      phase, comparable ? comparePixels(control.metrics[phase], experiment.metrics[phase]) : null,
    ]));
    for (const arm of pair) {
      if (!arm.metrics) continue;
      delete arm.metrics.first.rgba;
      delete arm.metrics.zoom.rgba;
    }
    console.log(JSON.stringify({ pair, pixels }));
    report.rounds.push({ pair, pixels });
    await writeFile(path.join(reports, 'report.json'), JSON.stringify(report, null, 2) + '\n');
  }
  const experiment = report.rounds.flatMap(round => round.pair).filter(arm => arm.segmented);
  if (experiment.some(arm => arm.error)) process.exitCode = 1;
} finally {
  await browser?.close();
  await rm(output, { recursive: true, force: true });
}

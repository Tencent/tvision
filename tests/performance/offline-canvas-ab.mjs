import { availableParallelism, cpus, release } from 'node:os';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';
import { build } from 'vite';

const timeoutMs = 30_000;
const widths = [8, 16, 4, 32, 16, 4, 8, 32];
const folder = fileURLToPath(new URL('./', import.meta.url));
const output = await mkdtemp(path.join(tmpdir(), 'tvision-canvas-ab-'));
const reports = path.resolve('test-results/segmented-line-tune');
const url = 'http://127.0.0.1:48764';
const viewport = { width: 960, height: 540 };

async function runArm(context, round, tilePixels) {
  const page = await context.newPage();
  const events = [];
  const errors = [];
  const prefix = 'TVISION_AB ';
  page.on('console', message => {
    if (message.text().startsWith(prefix)) events.push(JSON.parse(message.text().slice(prefix.length)));
  });
  page.on('pageerror', error => errors.push(error.message));
  const arm = { round, tilePixels, events };
  let timer;
  try {
    await page.goto(url);
    await page.waitForFunction(() => window.runOfflineCanvasAB);
    const began = performance.now();
    try {
      arm.metrics = await Promise.race([
        page.evaluate(mode => window.runOfflineCanvasAB(mode), tilePixels),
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
        if (!id.endsWith('/utils/segmentedLine.ts')) return;
        const index = code.indexOf('export function drawSegmentedLine');
        return code.slice(0, index) + code.slice(index)
          .replace('  if (points.length', '  const tilePixels = (globalThis as any).segmentTuning?.tilePixels ?? TILE_PIXELS;\n  if (points.length')
          .replaceAll('<= TILE_PIXELS', '<= tilePixels')
          .replaceAll(' / TILE_PIXELS', ' / tilePixels')
          .replaceAll(' * TILE_PIXELS', ' * tilePixels')
          .replaceAll('+= TILE_PIXELS', '+= tilePixels')
          .replace('  let left = (start - offsetX) / scaleX;', '  const seams: number[] = [];\n  let strokes = 0;\n  let largestPath = 0;\n  let left = (start - offsetX) / scaleX;')
          .replace('    if (to - from >= 2) draw(points.slice(from, to), { ...rect, x: left, width: right - left });', '    if (edge < end) seams.push(edge);\n    if (to - from >= 2) { strokes++; largestPath = Math.max(largestPath, to - from); draw(points.slice(from, to), { ...rect, x: left, width: right - left }); }')
          .replace('  return true;\n}', '  (globalThis as any).segmentTuning?.batches.push({ vertices: points.length, strokes, largestPath, seams });\n  return true;\n}');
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
  for (const [index, width] of widths.entries()) {
    const arm = await runArm(context, index + 1, width);
    if (arm.metrics) {
      delete arm.metrics.first.rgba;
      delete arm.metrics.zoom.rgba;
    }
    console.log(JSON.stringify(arm));
    report.rounds.push(arm);
    await writeFile(path.join(reports, 'report.json'), JSON.stringify(report, null, 2) + '\n');
  }
} finally {
  await browser?.close();
  await rm(output, { recursive: true, force: true });
}

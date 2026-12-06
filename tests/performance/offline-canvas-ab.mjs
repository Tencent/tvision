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
const reports = path.resolve('test-results/offline-canvas-ab');
const url = 'http://127.0.0.1:48764';
const viewport = { width: 960, height: 540 };

async function runArm(context, round, useOfflineCanvas) {
  const page = await context.newPage();
  const events = [];
  const errors = [];
  const prefix = 'TVISION_AB ';
  page.on('console', message => {
    if (message.text().startsWith(prefix)) events.push(JSON.parse(message.text().slice(prefix.length)));
  });
  page.on('pageerror', error => errors.push(error.message));
  const arm = { round, useOfflineCanvas, events };
  let timer;
  try {
    await page.goto(url);
    await page.waitForFunction(() => window.runOfflineCanvasAB);
    const began = performance.now();
    try {
      arm.metrics = await Promise.race([
        page.evaluate(mode => window.runOfflineCanvasAB(mode), useOfflineCanvas),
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
  console.log(JSON.stringify(arm));
  return arm;
}

let browser;
try {
  const bundle = await build({
    configFile: false, root: folder, publicDir: false, logLevel: 'error',
    resolve: { alias: { src: path.join(folder, '../../packages/tvision-charts/src') } },
    plugins: [{
      name: 'offline-canvas-ab-entry',
      transformIndexHtml: { order: 'pre', handler: html => html.replace('./browser.mjs', './offline-canvas-ab-browser.mjs') },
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
    for (const mode of index % 2 === 0 ? [true, false] : [false, true]) {
      pair.push(await runArm(context, index + 1, mode));
    }
    const comparable = pair.every(arm => arm.metrics && !arm.error);
    const pixelsMatch = Object.fromEntries(['first', 'zoom'].map(phase => [
      phase, comparable ? isDeepStrictEqual(pair[0].metrics[phase].layers, pair[1].metrics[phase].layers) : null,
    ]));
    report.rounds.push({ pair, pixelsMatch });
    await writeFile(path.join(reports, 'report.json'), JSON.stringify(report, null, 2) + '\n');
  }
  const direct = report.rounds.flatMap(round => round.pair).filter(arm => !arm.useOfflineCanvas);
  if (direct.some(arm => arm.error)) process.exitCode = 1;
} finally {
  await browser?.close();
  await rm(output, { recursive: true, force: true });
}

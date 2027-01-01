import { chromium } from 'playwright-core';
import { build } from 'vite';
import { appendFile, mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { drawWarnings, regressions, summarize } from './measurements.mjs';

const { values } = parseArgs({
  options: {
    base: { type: 'string' },
    stress: { type: 'boolean' },
    scenario: { type: 'string', multiple: true },
    samples: { type: 'string' },
  },
});
const suite = values.stress ? 'stress' : 'representative';
const samples = Number(values.samples ?? (values.stress ? 3 : 7));
if (!Number.isInteger(samples) || samples < 3) throw new Error('--samples 必须是不小于 3 的整数');

const root = fileURLToPath(new URL('../..', import.meta.url));
const folder = path.dirname(fileURLToPath(import.meta.url));
const viewport = { width: 960, height: 540 };
const url = 'http://127.0.0.1:48764';
const threshold = { ratio: 0.15, milliseconds: 5 };

async function measureScenario(page, id) {
  const run = async () => {
    let timer;
    try {
      return await Promise.race([
        page.evaluate(scenario => window.runRenderBenchmark(scenario), id),
        new Promise((_, reject) => {
          timer = setTimeout(() => reject(new Error('Timeout after 30 seconds')), 30_000);
        }),
      ]);
    } finally {
      clearTimeout(timer);
    }
  };
  for (let i = 0; i < (values.stress ? 1 : 2); i++) await run();
  const measured = [];
  for (let i = 0; i < samples; i++) measured.push(await run());
  return { samples: measured, median: summarize(measured) };
}

async function collect(browser, source, baseline) {
  const output = await mkdtemp(path.join(os.tmpdir(), 'tvision-render-perf-'));
  try {
    const context = await browser.newContext({ viewport, deviceScaleFactor: 1 });
    try {
      return await render(context, output, source, baseline);
    } finally {
      await context.close();
    }
  } finally {
    await rm(output, { recursive: true, force: true });
  }
}

async function render(context, output, source, baseline) {
  const buildResult = await build({
    configFile: false, root: folder, publicDir: false,
    resolve: { alias: { src: path.resolve(source, 'packages/tvision-charts/src') } },
    build: { outDir: output, reportCompressedSize: false, chunkSizeWarningLimit: 2_000 },
    logLevel: 'error',
  });
  const outputs = Array.isArray(buildResult) ? buildResult : [buildResult];
  const assets = new Set(['index.html', ...outputs.flatMap(item => item.output.map(asset => asset.fileName))]);
  await context.route('**/*', async route => {
    const request = new URL(route.request().url());
    const file = request.pathname.slice(1) || 'index.html';
    if (request.origin !== url || !assets.has(file)) return route.abort();
    await route.fulfill({ path: path.join(output, file) });
  });
  const catalogPage = await context.newPage();
  await catalogPage.goto(url);
  await catalogPage.waitForFunction(() => window.renderBenchmarkScenarios);
  const catalog = await catalogPage.evaluate(() => window.renderBenchmarkScenarios);
  const available = values.stress ? [...catalog.stress, ...catalog.manualStress] : catalog.representative;
  const loads = await catalogPage.evaluate(() => window.renderBenchmarkLoads);
  await catalogPage.close();
  const scenarios = {};
  const ids = values.scenario ?? catalog[suite];
  if (ids.some(id => !available.includes(id))) throw new Error(`无效场景，${suite} 可用：${available.join(', ')}`);

  console.log(baseline ? 'Current' : 'Collecting', source, suite, samples);
  for (const id of ids) {
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    try {
      await page.goto(url);
      await page.waitForFunction(() => window.runRenderBenchmark);
      let result = await measureScenario(page, id);
      const fixed = baseline?.[id]?.median;
      let failed = regressions(fixed, result.median, threshold);
      if (failed.length) {
        const retry = await measureScenario(page, id);
        result = { ...retry, initial: result };
        failed = regressions(fixed, retry.median, threshold, result.initial.median);
      }
      if (errors.length) throw new Error(errors.join('; '));
      scenarios[id] = { ...result, load: loads[id], regressions: failed };
      console.log(id, result.median, failed);
    } catch (error) {
      const message = [...new Set([error.message, ...errors])].join(' / ');
      scenarios[id] = { error: message, load: loads[id] };
      process.stderr.write(`${id}: ${message}\n`);
    } finally {
      await page.close();
    }
  }
  return scenarios;
}

const browser = await chromium.launch(process.env.PERF_CHROME_PATH
  ? { executablePath: process.env.PERF_CHROME_PATH }
  : { channel: 'chrome' });
try {
  // Both builds use the same harness, fixtures, installed dependencies and browser.
  const profile = {
    chrome: browser.version(), os: os.platform(), cpu: os.cpus()[0]?.model,
    viewport, deviceScaleFactor: 1, samples, suite, scenarios: values.scenario,
  };
  const baseline = values.base ? { profile, scenarios: await collect(browser, values.base) } : undefined;
  const current = { profile, scenarios: await collect(browser, root, baseline?.scenarios) };
  const dir = path.join(root, 'benchmark-results');
  await mkdir(dir, { recursive: true });
  const file = path.join(dir, values.stress ? 'stress.json' : 'performance.json');
  await writeFile(file, JSON.stringify({ baseline, current, threshold }, null, 2));
  console.log(file);
  const warnings = drawWarnings(baseline, current);
  if (warnings.length) {
    const rows = ['### ' + suite + ' · Draw counts', '', '| Scenario | Base | Current | Note |', '| --- | ---: | ---: | --- |'];
    for (const { id, before, count, change } of warnings) {
      rows.push(`| ${id} | ${before ?? '—'} | ${count} | ${change} |`);
      const prefix = process.env.GITHUB_ACTIONS && count > before ? '::warning::' : '';
      console.warn(`${prefix}${id} · ${change} (${before ?? '—'} → ${count})`);
    }
    if (process.env.GITHUB_STEP_SUMMARY) await appendFile(process.env.GITHUB_STEP_SUMMARY, rows.join('\n') + '\n');
  }
} finally {
  await browser.close();
}

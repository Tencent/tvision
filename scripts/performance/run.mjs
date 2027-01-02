import { chromium } from 'playwright-core';
import { appendFile, mkdir, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { identicalAssets, withBundles } from './build.mjs';
import { drawWarnings, operationTable, measurePair, summarize } from './measurements.mjs';

const { values } = parseArgs({
  options: {
    base: { type: 'string' },
    'current-only': { type: 'boolean' },
    all: { type: 'boolean' },
    stress: { type: 'boolean' },
    scenario: { type: 'string', multiple: true },
    samples: { type: 'string' },
  },
});
if (values.base !== undefined && (!values.base || values['current-only'])) {
  throw new Error('--base 需要有效目录且不能与 --current-only 同时使用');
}
if (values.all && (values.stress || values.scenario)) {
  throw new Error('--all 不能与 --stress 或 --scenario 同时使用');
}
const suites = values.all ? ['representative', 'stress'] : [values.stress ? 'stress' : 'representative'];
if (values.samples !== undefined && (!Number.isInteger(Number(values.samples)) || Number(values.samples) < 3)) {
  throw new Error('--samples 必须是不小于 3 的整数');
}

const root = fileURLToPath(new URL('../..', import.meta.url));
const dir = path.join(root, 'benchmark-results');
const viewport = { width: 960, height: 540 };
const url = 'http://127.0.0.1:48764';
const threshold = { ratio: 0.15, milliseconds: 5 };

async function measureScenario(page, id, { samples, suite }) {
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
  for (let i = 0; i < (suite === 'stress' ? 1 : 2); i++) await run();
  const measured = [];
  for (let i = 0; i < samples; i++) measured.push(await run());
  return { samples: measured, median: summarize(measured) };
}

async function prepare(context, { output, assets }) {
  await context.route('**/*', async route => {
    const request = new URL(route.request().url());
    const file = request.pathname.slice(1) || 'index.html';
    if (request.origin !== url || !assets.has(file)) return route.abort();
    await route.fulfill({ path: path.join(output, file) });
  });
}

async function collect(browser, bundles, profile) {
  const contexts = {};
  try {
    for (const [key, bundle] of Object.entries(bundles)) {
      if (!bundle) continue;
      contexts[key] = await browser.newContext({ viewport, deviceScaleFactor: 1 });
      await prepare(contexts[key], bundle);
    }
    return await render(contexts, profile);
  } finally {
    await Promise.all(Object.values(contexts).map(context => context.close()));
  }
}

async function render(contexts, profile) {
  const { suite } = profile;
  const catalogPage = await contexts.current.newPage();
  await catalogPage.goto(url);
  await catalogPage.waitForFunction(() => window.renderBenchmarkScenarios);
  const catalog = await catalogPage.evaluate(() => window.renderBenchmarkScenarios);
  const available = suite === 'stress' ? [...catalog.stress, ...catalog.manualStress] : catalog.representative;
  const loads = await catalogPage.evaluate(() => window.renderBenchmarkLoads);
  await catalogPage.close();
  const baseline = contexts.baseline ? { profile, scenarios: {} } : undefined;
  const current = { profile, scenarios: {} };
  const ids = values.scenario ?? catalog[suite];
  if (ids.some(id => !available.includes(id))) throw new Error(`无效场景，${suite} 可用：${available.join(', ')}`);

  async function measure(context, id) {
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    try {
      await page.goto(url);
      await page.waitForFunction(() => window.runRenderBenchmark);
      const result = await measureScenario(page, id, profile);
      if (errors.length) throw new Error(errors.join('; '));
      return { ...result, load: loads[id] };
    } catch (error) {
      const message = [...new Set([error.message, ...errors])].join(' / ');
      process.stderr.write(`${id}: ${message}\n`);
      return { error: message, load: loads[id] };
    } finally {
      await page.close();
    }
  }
  for (const id of ids) {
    const pair = await measurePair(
      baseline && (() => measure(contexts.baseline, id)),
      () => measure(contexts.current, id),
      threshold,
      profile.identicalAssets,
    );
    if (baseline) baseline.scenarios[id] = pair.baseline;
    current.scenarios[id] = pair.current;
    const { median, regressions, unstable, error } = pair.current;
    console.log(id, error ?? median, { regressions, unstable });
  }
  return { baseline, current };
}

function resultFile(suite) {
  return path.join(dir, suite === 'stress' ? 'stress.json' : 'performance.json');
}

async function runSuite(browser, bundles, suite, identical) {
  const samples = Number(values.samples ?? (suite === 'stress' ? 3 : 7));
  const profile = {
    chrome: browser.version(), os: os.platform(), cpu: os.cpus()[0]?.model,
    viewport, deviceScaleFactor: 1, samples, suite, identicalAssets: identical, scenarios: values.scenario,
  };
  const { baseline, current } = await collect(browser, bundles, profile);
  const file = resultFile(suite);
  await writeFile(file, JSON.stringify({ baseline, current, threshold }, null, 2));
  console.log(file);
  if (suite === 'representative' && process.env.GITHUB_STEP_SUMMARY) {
    await appendFile(process.env.GITHUB_STEP_SUMMARY, operationTable(current));
  }
  const warnings = drawWarnings(baseline, current).filter(row => suite === 'stress' || row.change === 'increased');
  if (warnings.length) {
    const rows = ['### ' + suite + ' · Draw counts', '', '| Scenario | Base | Current | Note |', '| --- | ---: | ---: | --- |'];
    for (const { id, before, count, change } of warnings) {
      rows.push(`| ${id} | ${before ?? '—'} | ${count} | ${change} |`);
      const prefix = process.env.GITHUB_ACTIONS && count > before ? '::warning::' : '';
      console.warn(`${prefix}${id} · ${change} (${before ?? '—'} → ${count})`);
    }
    if (process.env.GITHUB_STEP_SUMMARY) await appendFile(process.env.GITHUB_STEP_SUMMARY, rows.join('\n') + '\n');
  }
}

const timings = [];
function elapsed(stage, start) {
  const seconds = ((performance.now() - start) / 1000).toFixed(2);
  timings.push(`| ${stage} | ${seconds} s |`);
  console.log(`[benchmark] ${stage} ${seconds} s`);
}

await mkdir(dir, { recursive: true });
if (process.env.GITHUB_ACTIONS) {
  for (const suite of suites) await rm(resultFile(suite), { force: true });
}
const start = performance.now();
await withBundles(values['current-only'] ? undefined : values.base ?? null, root, async bundles => {
  const identical = await identicalAssets(bundles);
  if (identical) console.log('Identical benchmark assets. Significant timing changes are unstable.');
  elapsed(bundles.baseline ? 'Build base + current' : 'Build current', start);
  const launch = performance.now();
  const browser = await chromium.launch(process.env.PERF_CHROME_PATH
    ? { executablePath: process.env.PERF_CHROME_PATH }
    : { channel: 'chrome' });
  try {
    elapsed('Chrome launch', launch);
    for (const suite of suites) {
      const begin = performance.now();
      try {
        await runSuite(browser, bundles, suite, identical);
      } catch (error) {
        // A failed suite must not discard the other suite's report.
        console.error(suite, error);
        process.exitCode = 1;
      } finally {
        elapsed(suite, begin);
      }
    }
  } finally {
    await browser.close();
  }
});
elapsed('Total', start);
if (process.env.GITHUB_STEP_SUMMARY) {
  const rows = ['### Benchmark timings', '', '| Stage | Duration |', '| --- | ---: |', ...timings];
  await appendFile(process.env.GITHUB_STEP_SUMMARY, '\n' + rows.join('\n') + '\n');
}

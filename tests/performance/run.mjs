import { chromium } from 'playwright-core';
import { build } from 'vite';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { isDeepStrictEqual, parseArgs } from 'node:util';
import { gate, hash, profileKey, readJson, summarize, writeJson } from './measurements.mjs';

const { values } = parseArgs({
  options: {
    diagnose: { type: 'boolean' },
    stress: { type: 'boolean' },
    scenario: { type: 'string', multiple: true },
    samples: { type: 'string' },
  },
});
const suite = values.stress ? 'stress' : 'representative';
const samples = Number(values.samples ?? (values.stress ? 3 : 7));
if (!Number.isInteger(samples) || samples < 3) throw new Error('--samples 必须是不小于 3 的整数');

const root = fileURLToPath(new URL('../..', import.meta.url));
const folder = path.join(root, 'tests/performance');
const viewport = { width: 960, height: 540 };
const url = 'http://127.0.0.1:48764';
const threshold = { ratio: 0.15, milliseconds: 5 };

function regressions(baseline, current) {
  if (!baseline) return [];
  return Object.entries(current).filter(([key, ms]) => {
    const before = baseline[key];
    return gate.has(key) && Number.isFinite(before) && ms > before * (1 + threshold.ratio) && ms - before > threshold.milliseconds;
  }).map(([key]) => key);
}

const metricLabels = {
  dataMs: '准备数据', actionMs: '配置或添加调用', firstDrawMs: '到首次有效绘制', drawMs: 'Canvas 绘制', interactionMs: '缩放重绘',
};
const formatMs = ms => Number.isFinite(ms) ? `${ms.toFixed(2)} ms` : '—';

function reportMarkdown(report, baseline, previous) {
  const lines = [
    '# TVision 本地渲染性能',
    '',
    `Chrome ${report.profile.chrome} · ${report.profile.os} · ${viewport.width}×${viewport.height} · 每场景 ${samples} 次采样取中位数`,
    '',
    process.env.PERF_BASELINE_DIR && !baseline
      ? '当前 CI 环境尚未配置固定基准。'
      : '回退判据为耗时同时增加超过 15% 和 5 ms，复测后仍超过阈值则失败。',
    '',
    '| 场景 | 指标 | 首版基准 | 上次通过 | 本次 | 较上次 | 结果 |',
    '| --- | --- | ---: | ---: | ---: | ---: | --- |',
  ];
  const errors = [];
  for (const [id, result] of Object.entries(report.scenarios)) {
    if (result.error) {
      lines.push(`| ${id} | — | — | — | — | — | 失败 |`);
      errors.push(`- ${id}：${result.error.replace(/\s+/g, ' ')}`);
      continue;
    }
    for (const [key, ms] of Object.entries(result.median)) {
      const previousMs = previous?.scenarios[id]?.median[key];
      const delta = Number.isFinite(previousMs) && previousMs > 0
        ? `${((ms / previousMs - 1) * 100).toFixed(1)}%` : '—';
      const fixed = baseline?.scenarios[id]?.median[key];
      const checked = gate.has(key) && Number.isFinite(fixed);
      const state = result.regressions.includes(key) ? '回退' : checked ? '通过' : '观察';
      lines.push(`| ${id} | ${metricLabels[key]} | ${formatMs(fixed)} | ${formatMs(previousMs)} | ${formatMs(ms)} | ${delta} | ${state} |`);
    }
  }
  if (errors.length) lines.push('', '## 场景错误', '', ...errors);
  return `${lines.join('\n')}\n`;
}

async function measureScenario(page, id) {
  const run = async () => {
    let timer;
    try {
      return await Promise.race([
        page.evaluate(scenario => window.runRenderBenchmark(scenario), id),
        new Promise((_, reject) => {
          timer = setTimeout(() => reject(new Error('浏览器场景超过 30 秒')), 30_000);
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

const output = await mkdtemp(path.join(os.tmpdir(), 'tvision-render-perf-'));
let browser;
async function run() {
  const buildResult = await build({
    configFile: false, root: folder, publicDir: false,
    resolve: { alias: { src: path.join(root, 'packages/tvision-charts/src') } },
    plugins: values.diagnose ? [{
      name: 'render-diagnostic-entry',
      transformIndexHtml: { order: 'pre', handler: html => html.replace('./browser.mjs', './diagnostic-browser.mjs') },
    }] : [],
    build: { outDir: output, reportCompressedSize: false, chunkSizeWarningLimit: 2_000 },
    logLevel: 'error',
  });
  const outputs = Array.isArray(buildResult) ? buildResult : [buildResult];
  const assets = new Set(['index.html', ...outputs.flatMap(item => item.output.map(asset => asset.fileName))]);
  browser = await chromium.launch(process.env.PERF_CHROME_PATH
    ? { executablePath: process.env.PERF_CHROME_PATH }
    : { channel: 'chrome' });
  const entrySource = await readFile(path.join(folder, 'scenarios.mjs'), 'utf8');
  const demoImports = [...entrySource.matchAll(/from '(\.\.\/\.\.\/site\/[^']+)'/g)];
  const demoOptions = await Promise.all(demoImports.map(([, location]) => readFile(path.resolve(folder, `${location}.ts`), 'utf8')));
  const profile = {
    chrome: browser.version(),
    os: `${os.platform()} ${os.release()}`,
    arch: os.arch(),
    cpu: os.cpus()[0]?.model,
    viewport,
    deviceScaleFactor: 1,
    samples,
    suite,
    scenarios: [...(values.scenario ?? [])].sort(),
    fixtures: hash(JSON.stringify([entrySource, demoOptions, await readFile(path.join(folder, 'browser.mjs'), 'utf8')])),
  };
  const key = profileKey(profile);
  const results = path.resolve(process.env.PERF_RESULTS_DIR || path.join(folder, 'results'), key);
  await mkdir(results, { recursive: true });
  const baselineFile = path.join(results, 'baseline.json');
  const previousFile = path.join(results, 'last-pass.json');
  // CI compares only against an explicitly saved, compatible baseline.
  const baseline = await readJson(process.env.PERF_BASELINE_DIR
    ? path.resolve(process.env.PERF_BASELINE_DIR, key, 'baseline.json')
    : baselineFile);
  if (baseline && !isDeepStrictEqual(baseline.profile, profile)) throw new Error('固定基准与运行环境不一致');
  const previous = await readJson(previousFile);
  const requireBaseline = process.env.PERF_REQUIRE_BASELINE === '1';
  const report = {
    at: new Date().toISOString(), profile, thresholds: threshold,
    baselineAt: baseline?.at ?? null, previousAt: previous?.at ?? null,
    baselineRequired: requireBaseline, baselineMissing: [], scenarios: {},
  };
  const context = await browser.newContext({ viewport, deviceScaleFactor: 1 });
  await context.route('**/*', async route => {
    const request = new URL(route.request().url());
    const file = request.pathname.slice(1) || 'index.html';
    if (request.origin !== url || !assets.has(file)) return route.abort();
    await route.fulfill({ path: path.join(output, file) });
  });
  if (values.diagnose) {
    const { diagnoseLine } = await import('./diagnostic.mjs');
    await diagnoseLine(browser, context, url);
    return;
  }
  const catalogPage = await context.newPage();
  await catalogPage.goto(url);
  await catalogPage.waitForFunction(() => window.renderBenchmarkScenarios);
  const available = await catalogPage.evaluate(profileName => window.renderBenchmarkScenarios[profileName], suite);
  const interactions = await catalogPage.evaluate(() => window.renderBenchmarkInteractions);
  await catalogPage.close();
  report.expectedScenarios = available;
  const ids = values.scenario ?? available;
  if (ids.some(id => !available.includes(id))) throw new Error(`无效场景，${suite} 可用：${available.join(', ')}`);

  for (const id of ids) {
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    try {
      await page.goto(url);
      await page.waitForFunction(() => window.runRenderBenchmark);
      let result = await measureScenario(page, id);
      const interaction = interactions[id];
      if (interaction.applicable && !Number.isFinite(result.median.interactionMs)) {
        throw new Error('缩放场景没有生成重绘耗时');
      }
      const fixed = baseline?.scenarios[id]?.median;
      let failed = regressions(fixed, result.median);
      if (failed.length) {
        const retry = await measureScenario(page, id);
        result = { ...retry, initial: result };
        failed = regressions(fixed, retry.median);
      }
      if (errors.length) throw new Error(errors.join('; '));
      const checked = Object.keys(result.median).filter(key => gate.has(key) && Number.isFinite(fixed?.[key]));
      for (const metric of Object.keys(result.median).filter(key => gate.has(key))) {
        if (!Number.isFinite(fixed?.[metric])) report.baselineMissing.push(`${id}/${metric}`);
      }
      report.scenarios[id] = { ...result, interaction, checked, regressions: failed };
      process.stdout.write(`${id}: ${formatMs(result.median.firstDrawMs)}${failed.length ? ' (回退)' : ''}\n`);
    } catch (error) {
      const message = [...new Set([error.message, ...errors])].join(' / ');
      report.scenarios[id] = { error: message };
      process.stderr.write(`${id}: ${message}\n`);
    } finally {
      await page.close();
    }
  }
  const failed = Object.values(report.scenarios).some(item => item.error || item.regressions.length)
    || (requireBaseline && report.baselineMissing.length > 0);
  if (requireBaseline && report.baselineMissing.length) {
    process.stderr.write(`固定基准缺失，检查失败。配置 ${key}，缺少 ${report.baselineMissing.length} 个指标。\n`);
  }
  if (!failed) {
    if (!baseline && !process.env.PERF_BASELINE_DIR) await writeJson(baselineFile, report);
    await writeJson(previousFile, report);
  }
  await mkdir(path.join(results, 'runs'), { recursive: true });
  await writeJson(path.join(results, 'runs', `${report.at.replace(/[:.]/g, '-')}-${process.pid}.json`), report);
  await writeJson(path.join(results, 'latest.json'), report);
  const markdown = path.join(results, 'latest.md');
  const markdownText = reportMarkdown(report, baseline ?? (failed || process.env.PERF_BASELINE_DIR ? null : report), previous);
  await writeFile(markdown, markdownText);
  if (process.env.PERF_REPORT_DIR) {
    const reportFolder = path.resolve(process.env.PERF_REPORT_DIR);
    await mkdir(reportFolder, { recursive: true });
    await writeFile(path.join(reportFolder, 'report.md'), markdownText);
    await writeJson(path.join(reportFolder, 'report.json'), report);
  }
  process.stdout.write(`报告：${markdown}\n`);
  if (failed) process.exitCode = 1;
}

try {
  await run();
} finally {
  await browser?.close();
  await rm(output, { recursive: true, force: true });
}

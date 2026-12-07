import { spawn } from 'node:child_process';
import { mkdir, open, rm } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { isDeepStrictEqual, parseArgs } from 'node:util';
import { gate, profileKey, readJson, summarize, writeJson } from './measurements.mjs';

const commonMetrics = ['dataMs', 'actionMs', 'firstDrawMs', 'drawMs'];
const duration = value => Number.isFinite(value) && value >= 0;

function validateReport(report, file) {
  if (!report) throw new Error(`找不到报告 ${file}`);
  const { at, expectedScenarios, profile, scenarios } = report;
  if (!Number.isFinite(Date.parse(at)) || !['representative', 'stress'].includes(profile?.suite)
    || !Array.isArray(profile.scenarios) || profile.scenarios.length
    || !Number.isInteger(profile.samples) || profile.samples < 3
    || !Array.isArray(expectedScenarios) || !expectedScenarios.length
    || !isDeepStrictEqual([...expectedScenarios].sort(), Object.keys(scenarios ?? {}).sort())) {
    throw new Error(`需要整组性能报告，请重新运行测试，生成完整报告 ${file}`);
  }
  for (const [id, result] of Object.entries(scenarios)) {
    const { error, regressions, samples, median } = result ?? {};
    if (error || !Array.isArray(regressions) || regressions.length
      || !Array.isArray(samples) || samples.length !== profile.samples
      || !median || !commonMetrics.every(key => Object.hasOwn(median, key))
      || !samples.every(sample => sample && Object.keys(sample).length === Object.keys(median).length
        && Object.keys(median).every(key => duration(sample[key])))
      || !isDeepStrictEqual(summarize(samples), median)) {
      throw new Error(`场景 ${id} 失败、回退或采样不完整，报告 ${file}`);
    }
  }
}

function evaluate(baseline, first, repeat) {
  if (baseline && !isDeepStrictEqual(baseline.profile, first.profile)) {
    throw new Error('现有基准与报告环境不一致');
  }
  const existing = baseline?.scenarios ?? {};
  for (const id of Object.keys(existing)) {
    if (!Object.hasOwn(first.scenarios, id)) throw new Error(`缺少原基准场景 ${id}`);
  }
  const changes = [];
  const slower = [];
  const scenarios = Object.fromEntries(Object.entries(first.scenarios).map(([id, result]) => {
    const before = existing[id]?.median ?? {};
    const after = repeat.scenarios[id].median;
    const keys = Object.keys(result.median).sort();
    if (!isDeepStrictEqual(keys, Object.keys(after).sort())
      || [...gate].some(key => Object.hasOwn(before, key) && !keys.includes(key))) {
      throw new Error(`场景 ${id} 的基准指标缺失或不一致`);
    }
    const median = Object.fromEntries(Object.entries(result.median).map(([key, value]) => {
      const candidate = Math.max(value, after[key]);
      if (!gate.has(key)) return [key, before[key] ?? candidate];
      if (before[key] !== undefined && !duration(before[key])) throw new Error(`基准指标无效 ${id}/${key}`);
      if (candidate > before[key]) slower.push(`${id}/${key} ${before[key].toFixed(2)} → ${candidate.toFixed(2)} ms`);
      if (before[key] === undefined || candidate < before[key]) {
        const old = before[key] === undefined ? '新增' : `${before[key].toFixed(2)} →`;
        changes.push(`${id}/${key} ${old} ${candidate.toFixed(2)} ms`);
      }
      return [key, candidate];
    }));
    return [id, { median }];
  }));
  return { changes, slower, scenarios };
}

function measure(suite, directory, base) {
  const runner = fileURLToPath(new URL('./run.mjs', import.meta.url));
  const flags = suite === 'stress' ? ['--stress'] : [];
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [runner, ...flags], {
      stdio: 'inherit',
      env: { ...process.env, PERF_BASELINE_DIR: base, PERF_REPORT_DIR: directory },
    });
    child.once('error', reject);
    child.once('close', code => {
      if (code === 0) resolve();
      else reject(new Error(`性能测试未通过，请检查报告 ${directory}`));
    });
  });
}

async function withLock(directory, callback) {
  await mkdir(directory, { recursive: true });
  const file = path.join(directory, '.baseline-update.lock');
  const lock = await open(file, 'wx').catch(error => {
    if (error.code === 'EEXIST') throw new Error(`基准目录已有任务运行 ${directory}`);
    throw error;
  });
  try {
    return await callback();
  } finally {
    await lock.close();
    await rm(file);
  }
}

async function update(files, base, write) {
  const [first, repeat] = await Promise.all(files.map(readJson));
  validateReport(first, files[0]);
  validateReport(repeat, files[1]);
  if (Date.parse(first.at) >= Date.parse(repeat.at)) throw new Error('请按时间顺序传入两次独立运行的报告');
  if (!isDeepStrictEqual(first.profile, repeat.profile)
    || !isDeepStrictEqual([...first.expectedScenarios].sort(), [...repeat.expectedScenarios].sort())
    || !isDeepStrictEqual(first.thresholds, repeat.thresholds)) {
    throw new Error('两份报告的环境、场景或阈值不一致');
  }

  const folder = path.resolve(base, profileKey(first.profile));
  const file = path.join(folder, 'baseline.json');
  const apply = async () => {
    const baseline = await readJson(file);
    const { changes, slower, scenarios } = evaluate(baseline, first, repeat);
    if (slower.length) throw new Error(`基准保留，以下指标变慢\n${slower.join('\n')}`);
    if (!changes.length) {
      console.log(`所有基准指标持平，文件保留 ${file}`);
      return;
    }
    if (write) {
      await writeJson(file, {
        at: repeat.at, profile: first.profile, thresholds: first.thresholds, scenarios,
      });
    }
    console.log(`${write ? '已写入' : '预览'} ${file}\n${changes.join('\n')}`);
  };
  if (write) await withLock(folder, apply);
  else await apply();
}

async function run() {
  const { positionals, values } = parseArgs({
    allowPositionals: true,
    options: { write: { type: 'boolean' }, stress: { type: 'boolean' }, help: { type: 'boolean' } },
  });
  const usage = '用法  pnpm test:perf:baseline 或 pnpm test:perf:baseline:write，可加 --stress 或传入两份报告路径';
  if (values.help) {
    console.log(usage);
    return;
  }
  const base = path.resolve(process.env.PERF_BASELINE_DIR ?? fileURLToPath(new URL('./ci-baselines/', import.meta.url)));
  if (positionals.length === 2) return update(positionals, base, values.write);
  if (positionals.length) throw new Error(usage);

  const suite = values.stress ? 'stress' : 'representative';
  const results = process.env.PERF_RESULTS_DIR ?? fileURLToPath(new URL('../../test-results/', import.meta.url));
  const directory = path.resolve(results, 'baseline-candidates', suite);
  const complete = path.join(directory, 'complete.json');
  const runs = ['first', 'repeat'].map(label => path.join(directory, label));
  const files = runs.map(runDirectory => path.join(runDirectory, 'report.json'));

  await withLock(directory, async () => {
    if (values.write) {
      if (!await readJson(complete)) {
        const command = `pnpm test:perf:baseline${values.stress ? ' --stress' : ''}`;
        throw new Error(`没有可写入的报告，请先运行 ${command}`);
      }
      await update(files, base, true);
      return;
    }
    await rm(complete, { force: true });
    for (const runDirectory of runs) {
      await measure(suite, runDirectory, base);
    }
    await writeJson(complete, { files });
    console.log(`报告已保存到 ${directory}`);
    await update(files, base, false);
  });
}

try {
  await run();
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}

import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { readJson } from './measurements.mjs';

const runner = fileURLToPath(new URL('./run.mjs', import.meta.url));
for (const suite of ['representative', 'stress']) {
  const directory = path.resolve('test-results/ci', suite);
  const first = await readJson(path.join(directory, 'report.json'));
  if (first?.scenarios['line-1000000-unsampled']?.error?.includes('30 秒')) {
    const diagnostic = spawnSync(process.execPath, [runner, '--diagnose'], {
      stdio: 'inherit',
      env: { ...process.env, PERF_DIAGNOSTIC_TIMEOUT_MS: '30000' },
    });
    if (diagnostic.error) throw diagnostic.error;
  }
  if (suite === 'representative' && first?.scenarios['line-10000']
    && (first.scenarios['line-10000'].regressions?.includes('interactionMs')
      || first.baselineMissing?.includes('line-10000/interactionMs'))) {
    const diagnostic = spawnSync(process.execPath, [runner, '--diagnose', '--scenario', 'line-10000'], {
      stdio: 'inherit',
      env: {
        ...process.env, PERF_DIAGNOSTIC_TIMEOUT_MS: '30000',
        PERF_DIAGNOSTIC_DIR: 'test-results/ci/diagnostic-line-10000',
      },
    });
    if (diagnostic.error) throw diagnostic.error;
  }
  if (!first?.baselineMissing?.length) continue;
  if (Object.values(first.scenarios).some(item => item.error || item.regressions.length)) {
    console.error(`${suite} 有场景失败，无法生成完整基准候选，请先修复场景。`);
    process.exitCode = 1;
    continue;
  }
  const repeat = `${directory}-repeat`;
  const result = spawnSync(process.execPath, [runner, ...(suite === 'stress' ? ['--stress'] : [])], {
    stdio: 'inherit',
    env: { ...process.env, PERF_REQUIRE_BASELINE: '0', PERF_REPORT_DIR: repeat },
  });
  if (result.error) throw result.error;
  if (result.status !== 0) process.exitCode = 1;
  console.log(`基准候选已采集。下载报告后运行 pnpm test:perf:baseline ${directory}/report.json ${repeat}/report.json --write`);
}

import { spawn } from 'node:child_process';
import { createWriteStream } from 'node:fs';
import { mkdir, mkdtemp, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { finished } from 'node:stream/promises';
import { summarizeCoverage } from './report-component-coverage.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const output = path.join(root, 'test-results');
const timestamp = new Date().toISOString();
const runsFolder = path.join(output, 'runs');
await mkdir(runsFolder, { recursive: true });
const runDirectory = await mkdtemp(path.join(runsFolder, `${timestamp.replace(/[:.]/g, '-')}-`));
const coverageDirectory = path.join(runDirectory, 'coverage');
const testsFile = path.join(runDirectory, 'vitest.json');
const representativeDirectory = path.join(runDirectory, 'representative');
const stressDirectory = path.join(runDirectory, 'stress');
const npmEntry = process.env.npm_execpath;
const command = npmEntry ? process.execPath : 'pnpm';
const baseArgs = npmEntry ? [npmEntry] : [];

async function run(args, logPath, env = {}) {
  const log = createWriteStream(logPath);
  const started = performance.now();
  const child = spawn(command, [...baseArgs, ...args], {
    cwd: root, env: { ...process.env, ...env }, stdio: ['ignore', 'pipe', 'pipe'],
  });
  child.stdout.on('data', chunk => {
    process.stdout.write(chunk);
    log.write(chunk);
  });
  child.stderr.on('data', chunk => {
    process.stderr.write(chunk);
    log.write(chunk);
  });
  const status = await new Promise(resolve => {
    child.once('error', error => {
      log.write(`${error.message}\n`);
      resolve({ exitCode: 1, error: error.message });
    });
    child.once('close', (code, signal) => resolve({ exitCode: code ?? 1, signal }));
  });
  log.end();
  await finished(log);
  return { ...status, elapsedMs: Math.round(performance.now() - started) };
}

async function readOptional(file) {
  try {
    return await readFile(file, 'utf8');
  } catch (error) {
    if (error.code === 'ENOENT') return null;
    throw error;
  }
}

async function readJson(file) {
  const contents = await readOptional(file);
  return contents === null ? null : JSON.parse(contents);
}

const coverage = await run([
  'test:coverage', '--reporter=default', '--reporter=json', `--outputFile.json=${testsFile}`,
  `--coverage.reportsDirectory=${coverageDirectory}`,
], path.join(runDirectory, 'coverage.log'));

const representative = await run(
  ['test:perf'], path.join(runDirectory, 'representative.log'), { PERF_REPORT_DIR: representativeDirectory },
);
const stress = await run(
  ['test:perf', '--stress'], path.join(runDirectory, 'stress.log'), { PERF_REPORT_DIR: stressDirectory },
);

const coverageFile = await readJson(path.join(coverageDirectory, 'coverage-final.json'));
const vitest = await readJson(testsFile);
const coverageSummary = coverageFile ? summarizeCoverage(coverageFile) : null;
const representativeReport = await readJson(path.join(representativeDirectory, 'report.json'));
const stressReport = await readJson(path.join(stressDirectory, 'report.json'));
const representativeMarkdown = await readOptional(path.join(representativeDirectory, 'report.md'));
const stressMarkdown = await readOptional(path.join(stressDirectory, 'report.md'));

const phaseStatus = (phase, details) => phase.exitCode || !details ? '失败' : '通过';
const testCounts = vitest && {
  files: vitest.testResults.length, total: vitest.numTotalTests, passed: vitest.numPassedTests,
  failed: vitest.numFailedTests, skipped: vitest.numPendingTests, todo: vitest.numTodoTests,
};
const phases = [
  { name: 'Vitest 与 Istanbul 覆盖率', result: coverage, detail: coverageSummary && vitest, log: 'coverage.log' },
  { name: '代表场景性能', result: representative, detail: representativeReport, log: 'representative.log' },
  { name: '浏览器压力测试', result: stress, detail: stressReport, log: 'stress.log' },
];

function renderReport(prefix) {
  const lines = [
    '# TVision 测试报告',
    '',
    `运行时间 ${timestamp}`,
    '',
    '| 检查 | 结果 | 命令耗时 | 日志 |',
    '| --- | --- | ---: | --- |',
    ...phases.map(({ name, result, detail, log }) =>
      `| ${name} | ${phaseStatus(result, detail)} | ${(result.elapsedMs / 1000).toFixed(2)} s | [查看](${prefix}${log}) |`),
    '',
    '## Vitest 与 Istanbul 覆盖率',
    '',
  ];
  if (testCounts) {
    lines.push(
      `共 ${testCounts.files} 个测试文件、${testCounts.total} 个用例。通过状态 ${testCounts.passed} 个（含符合预期的失败用例），意外失败 ${testCounts.failed} 个，跳过 ${testCounts.skipped + testCounts.todo} 个。`,
      '',
    );
  }
  if (coverageSummary) {
    const names = { lines: '行', branches: '分支', statements: '语句', functions: '函数' };
    lines.push(
      `统计范围为核心包的 ${coverageSummary.files} 个源码文件。[Istanbul HTML](${prefix}coverage/index.html) · [覆盖率 JSON](${prefix}coverage/coverage-final.json) · [Vitest JSON](${prefix}vitest.json)`,
      '',
      '| 指标 | 已覆盖 | 总数 | 覆盖率 |',
      '| --- | ---: | ---: | ---: |',
      ...Object.entries(coverageSummary.overall).map(([name, { covered, total }]) =>
        `| ${names[name]} | ${covered} | ${total} | ${total ? (100 * covered / total).toFixed(2) + '%' : '—'} |`),
      '',
      '| 组件 | 已覆盖行数 | 行覆盖率 | 分支覆盖率 | 行目标 | 结果 |',
      '| --- | ---: | ---: | ---: | ---: | --- |',
      ...coverageSummary.rows.map(row =>
        `| ${row.component} | ${row.lines} | ${row['line coverage']} | ${row['branch coverage']} | ${row['line target']} | ${row.status === 'met' ? '达标' : '待提升'} |`),
    );
  } else {
    lines.push('本次运行未生成覆盖率数据，请查看对应日志。');
  }

  for (const [heading, folder, reportBody] of [
    ['代表场景性能', 'representative', representativeMarkdown],
    ['浏览器压力测试', 'stress', stressMarkdown],
  ]) {
    lines.push('', `## ${heading}`, '');
    if (reportBody) {
      lines.push(
        `[独立报告](${prefix}${folder}/report.md) · [原始采样 JSON](${prefix}${folder}/report.json)`,
        '',
        reportBody.replace(/^# [^\n]+\n+/, '').replace(/^## 场景错误$/m, '### 场景错误').trimEnd(),
      );
    } else {
      lines.push('本次运行未生成性能数据，请查看对应日志。');
    }
  }
  return `${lines.join('\n')}\n`;
}

const latest = path.join(output, 'latest.md');
const prefix = `${path.relative(output, runDirectory).split(path.sep).join('/')}/`;
await writeFile(path.join(runDirectory, 'report.md'), renderReport(''));
await writeFile(path.join(runDirectory, 'summary.json'), JSON.stringify({
  timestamp, phases: Object.fromEntries(phases.map(({ name, result, detail }) => [
    name, { ...result, hasReport: Boolean(detail) },
  ])),
  tests: testCounts, coverage: coverageSummary,
  performance: { representative: representativeReport, stress: stressReport },
}, null, 2) + '\n');
await writeFile(latest, renderReport(prefix));
process.stdout.write(`汇总报告 ${latest}\n本次归档 ${runDirectory}\n`);
if (phases.some(({ result, detail }) => phaseStatus(result, detail) === '失败')) process.exitCode = 1;

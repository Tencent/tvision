import assert from 'node:assert/strict';
import { test } from 'node:test';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { compatiblePerformance, marker, renderQualityComment } from '../pr-quality-report.mjs';
import { publishQualityComment } from '../publish-pr-quality.mjs';

const profile = { chrome: 'test', arch: 'arm64' };
const meta = { sha: 'a'.repeat(40), runNumber: 7, attempt: 1, runUrl: 'https://github.com/Tencent/tvision/actions/runs/22' };
const statuses = { coverage: 'failure', representative: 'failure', stress: 'skipped' };
const coverage = value => ({
  coverage: { overall: { lines: { covered: value, total: 100 } }, rows: [
    { component: 'widget/chartLine', 'line coverage': `${value}.00%`, status: 'open' },
  ] },
  tests: { total: 3, passed: 2, failed: 1 },
});
const performance = value => ({
  profile, scenarios: { line: { median: { firstDrawMs: value }, regressions: ['firstDrawMs'] } },
});

test('failure still shows measurements, comparison, gaps and skipped stress', () => {
  const comment = renderQualityComment({
    current: { coverage: coverage(70), representative: performance(120) },
    previous: { coverage: coverage(80), representative: performance(100) },
    statuses, meta,
  });
  assert.match(comment, /80\.00% \| 70\.00% \| -10\.00 pp \|/);
  assert.match(comment, /100\.00 ms \| 120\.00 ms \| ❌ \+20\.00 ms \/ \+20\.00%/);
  assert.match(comment, /100\.00 ms → 120\.00 ms \| ❌ \+20\.00 ms \/ \+20\.00% \| — \|/);
  assert.match(comment, /^\*\*测试失败\*\* · 3 个用例 · 1 个意外失败$/m);
  assert.match(comment, /^### 完整压测 · 未运行$/m);
});

test('regression without comparable history places the failure icon only in the change cell', () => {
  const comment = renderQualityComment({
    current: {
      representative: { profile, scenarios: {
        'line-10000': { median: { firstDrawMs: 219, interactionMs: 114 }, regressions: ['interactionMs'] },
        'bar-group': { median: { firstDrawMs: 26.2, interactionMs: 43 }, regressions: ['interactionMs'] },
      } },
    },
    previous: {}, statuses, meta,
  });
  assert.match(comment, /折线图 \| 219\.00 ms \| ℹ️ \| 114\.00 ms \| ❌ \|/);
  assert.match(comment, /柱状图 \| 26\.20 ms \| ℹ️ \| 43\.00 ms \| ❌ \|/);
  assert.doesNotMatch(comment, /ms ❌|❌ ℹ️|ℹ️ ❌/);
});

test('missing reports and incompatible browser profiles show no fabricated comparison', () => {
  const now = performance(120);
  const before = { ...performance(100), profile: { chrome: 'older', arch: 'arm64' } };
  assert.equal(compatiblePerformance(before, now), false);
  const comment = renderQualityComment({
    current: { representative: { ...now, scenarios: {
      ...now.scenarios, 'bad|key': { median: { firstDrawMs: 42 } },
      error: { error: '<script>not Markdown</script>' },
    } } },
    previous: { representative: before }, statuses, meta,
  });
  assert.match(comment, /未生成可读覆盖率/);
  assert.match(comment, /没有同采样配置/);
  assert.doesNotMatch(comment, /100\.00 ms|bad\|key|<script>/);
});

function fakeGitHub({ comment, sha = meta.sha } = {}) {
  const calls = [];
  const repository = { id: 2 };
  const pr = {
    number: 15, state: 'open', base: { ref: 'develop', repo: repository },
    head: { ref: 'feature', sha, repo: { id: 3 } },
  };
  const run = {
    event: 'pull_request', id: 22, run_attempt: 1, run_number: 7, workflow_id: 11,
    head_sha: meta.sha, head_branch: 'feature', head_repository: { id: 3, owner: { login: 'fork-owner' } },
    pull_requests: [],
  };
  const rest = {
    pulls: { list: async () => [pr], get: async () => ({ data: pr }) },
    actions: {
      listJobsForWorkflowRunAttempt: async () => [{ name: 'Unit tests', conclusion: 'failure' }],
      listWorkflowRuns: async () => ({ data: { workflow_runs: [] } }),
      listWorkflowRunArtifacts: async () => [],
    },
    issues: {
      listComments: () => [],
      updateComment: async payload => { calls.push({ method: 'update', ...payload }); },
      createComment: async payload => { calls.push({ method: 'create', ...payload }); },
    },
  };
  const paginate = (...args) => args[0](args[1]);
  paginate.iterator = async function* () { yield { data: comment ? [comment] : [] }; };
  const context = { repo: { owner: 'Tencent', repo: 'tvision' }, serverUrl: 'https://github.com', payload: { repository, workflow_run: run } };
  return { calls, context, github: { rest, paginate }, log: { notice() {}, warning() {} } };
}

test('publisher creates once, updates its bot comment and skips stale runs', async () => {
  for (const [config, expected] of [
    [{}, 'create'],
    [{ comment: { id: 123, user: { login: 'github-actions[bot]' }, body: marker } }, 'update'],
    [{ comment: { id: 123, user: { login: 'github-actions[bot]' }, body: `${marker}\n<!-- quality-run:8:1 -->` } }, undefined],
    [{ sha: 'b'.repeat(40) }, undefined],
  ]) {
    const { calls, context, github, log } = fakeGitHub(config);
    await publishQualityComment(github, context, log);
    assert.equal(calls[0]?.method, expected);
    assert.equal(calls.length, expected ? 1 : 0);
    if (expected) assert.match(calls[0].body, /本次未生成可读覆盖率/);
  }
});

test('publisher compares the two specific runs and renders partial results from a failing run', async () => {
  const { calls, context, github, log } = fakeGitHub();
  const check = github.rest.actions;
  check.listJobsForWorkflowRunAttempt = async ({ run_id }) => [
    { name: 'Unit tests', conclusion: run_id === 20 ? 'success' : 'failure' },
    { name: 'Browser performance', conclusion: 'failure' },
  ];
  check.listWorkflowRuns = async args => {
    assert.equal(args.branch, 'develop');
    assert.equal(args.event, 'push');
    assert.equal(args.status, 'completed');
    return { data: { workflow_runs: [{ id: 21, run_number: 6 }, { id: 20, run_number: 5 }] } };
  };
  const folder = mkdtempSync(join(tmpdir(), 'quality-archives-'));
  try {
    const archives = new Map();
    for (const [run, report] of [[20, coverage(80)], [21, coverage(90)], [22, coverage(70)]]) {
      writeFileSync(join(folder, 'coverage.json'), JSON.stringify(report));
      execFileSync('zip', ['-q', `${run}.zip`, 'coverage.json'], { cwd: folder });
      archives.set(run, readFileSync(join(folder, `${run}.zip`)));
    }
    check.listWorkflowRunArtifacts = async ({ run_id }) => [{
      name: 'quality-coverage-summary', id: run_id, size_in_bytes: archives.get(run_id).length,
    }];
    check.downloadArtifact = async ({ artifact_id }) => ({ data: archives.get(artifact_id) });
    await publishQualityComment(github, context, log);
    assert.equal(calls.length, 1);
    assert.match(calls[0].body, /actions\/runs\/20/);
    assert.match(calls[0].body, /80\.00% \| 70\.00% \| -10\.00 pp \|/);
    assert.match(calls[0].body, /1 个意外失败/);
    assert.match(calls[0].body, /\| 折线图 \| — \| — \| — \| — \| 80\.00% → 70\.00% \| -10\.00 pp \|/);

    const { repository, workflow_run: run } = context.payload;
    const [pr] = await github.rest.pulls.list();
    pr.head.repo = repository;
    run.head_repository.id = repository.id;
    run.run_attempt = 2;
    calls.length = 0;
    const samePr = { number: pr.number, base: { ref: pr.base.ref } };
    check.listWorkflowRuns = async ({ event, branch }) => {
      if (event === 'push') {
        assert.equal(branch, pr.base.ref);
        return { data: { workflow_runs: [{ id: 19 }] } };
      }
      assert.equal(event, 'pull_request');
      assert.equal(branch, pr.head.ref);
      return { data: { workflow_runs: [
        { ...run, pull_requests: [samePr] },
        { ...run, id: 21, run_number: 6, pull_requests: [{ ...samePr, number: 99 }] },
        { ...run, id: 20, run_number: 5, run_attempt: 3, pull_requests: [samePr] },
      ] } };
    };
    check.listWorkflowRunArtifacts = async ({ run_id }) => {
      assert.notEqual(run_id, 21);
      const attempt = { 20: 3, 22: 2 }[run_id];
      return archives.has(run_id) ? [{
        name: `quality-coverage-summary-${attempt}`, id: run_id, size_in_bytes: archives.get(run_id).length,
      }] : [];
    };
    await publishQualityComment(github, context, log);
    assert.equal(calls.length, 1);
    assert.match(calls[0].body, /本 PR · 覆盖率.*actions\/runs\/20\/attempts\/3/);
    assert.match(calls[0].body, /80\.00% \| 70\.00% \| -10\.00 pp \|/);
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
});

test('default view combines component performance and coverage and folds unchanged or secondary metrics', () => {
  const currentCoverage = { ...coverage(85), tests: { total: 3, passed: 3, failed: 0 } };
  const previousCoverage = coverage(80);
  currentCoverage.coverage.rows[0].status = 'met';
  for (const [input, rows] of [
    [currentCoverage, [
      { component: 'widget/chartBar', 'line coverage': '94.00%', status: 'met' },
      { component: 'widget/chartTopo', 'line coverage': '75.00%', status: 'open' },
      { component: 'widget/chartRadar', 'line coverage': '92.00%', status: 'met' },
      { component: 'component/visualMap', 'line coverage': '91.00%' },
    ]],
    [previousCoverage, [
      { component: 'widget/chartBar', 'line coverage': '94.00%', status: 'met' },
      { component: 'widget/chartTopo', 'line coverage': '76.00%', status: 'open' },
      { component: 'component/visualMap', 'line coverage': '90.00%' },
    ]],
  ]) input.coverage.rows.push(...rows);
  const currentPerformance = { profile, scenarios: {
    'line-10000': { median: { firstDrawMs: 90, interactionMs: 25 }, checked: ['firstDrawMs'] },
    'bar-group': { median: { firstDrawMs: 30, interactionMs: 1 } },
    'pie-basic': { median: { firstDrawMs: 15, drawMs: 5 } },
    'radar-basic': { median: { firstDrawMs: 18 } },
    'topo-grid-1024': { median: { firstDrawMs: 80, drawMs: 30 }, regressions: ['drawMs'] },
    'gauge-basic': { error: 'no pixels' },
  } };
  const previousPerformance = { profile, scenarios: {
    'line-10000': { median: { firstDrawMs: 100, interactionMs: 20 } },
    'bar-group': { median: { firstDrawMs: 20, interactionMs: 0 } },
    'pie-basic': { median: { firstDrawMs: 15, drawMs: 4 } },
    'topo-grid-1024': { median: { firstDrawMs: 80, drawMs: 15 } },
  } };
  const stress = { profile, scenarios: {
    'line-1000000-unsampled': { median: { firstDrawMs: 9376.30, interactionMs: 4080.40 } },
  } };
  const previousStress = { profile, scenarios: {
    'line-1000000-unsampled': { median: { firstDrawMs: 9600, interactionMs: 4080.40 } },
  } };

  const comment = renderQualityComment({
    current: { coverage: currentCoverage, representative: currentPerformance, stress },
    previous: {
      coverage: previousCoverage, representative: previousPerformance, stress: previousStress,
      sources: {
        coverage: { event: 'pull_request', url: 'https://github.com/Tencent/tvision/actions/runs/20' },
        representative: { event: 'pull_request', url: 'https://github.com/Tencent/tvision/actions/runs/20' },
        stress: { event: 'push', url: 'https://github.com/Tencent/tvision/actions/runs/19' },
      },
    },
    statuses: { ...statuses, coverage: 'success', stress: 'success' }, meta,
  });
  const start = comment.indexOf('<details>');
  const summary = comment.slice(0, start);
  const tables = comment.slice(start);

  assert.deepEqual(summary.match(/^### .+/gm), ['### 代表场景 · 失败', '### 完整压测 · 通过']);
  assert.match(summary, /^\*\*测试通过\*\* · 3 个用例$/m);
  assert.match(summary, /对比来源 \[本 PR · 覆盖率、代表场景\]\([^)]*\/20\) · \[目标分支 · 完整压测\]\([^)]*\/19\)/);
  assert.doesNotMatch(summary, /0 个意外失败|没有可比的变化/);
  assert.match(summary, /```diff/);
  assert.match(summary, /^\+\+ 全仓行覆盖率  80\.00% → 85\.00% \(\+5\.00 pp\)$/m);
  assert.match(summary, /^\| 组件 \| 首次绘制 \| 变化 \| 缩放重绘 \| 变化 \| 覆盖率 \| 变化 \|$/m);
  assert.match(summary, /^\| 压测场景 \| 首次绘制 \| 变化 \| 缩放重绘 \| 变化 \|$/m);
  assert.deepEqual(summary.match(/^\| (?:仪表盘|拓扑图|柱状图|折线图)(?:<br>[^|]+)? \|/gm),
    ['| 拓扑图 |', '| 仪表盘 |', '| 柱状图 |', '| 折线图 |']);
  assert.match(summary, /\| 折线图 \| 100\.00 ms → 90\.00 ms \| -10\.00 ms \/ -10\.00% \| 20\.00 ms → 25\.00 ms \| \+5\.00 ms \/ \+25\.00% \| 80\.00% → 85\.00% \| \+5\.00 pp \|/);
  assert.match(summary, /\| 拓扑图 \| 80\.00 ms \| ➖<br>Canvas 绘制 ❌ \| — \| — \| 76\.00% → 75\.00% \| -1\.00 pp \|/);
  assert.match(summary, /\| 柱状图 \| .* \| 0\.00 ms → 1\.00 ms \| \+1\.00 ms \| 94\.00% \| ➖ \|/);
  assert.match(summary, /\| `component\/visualMap` \| — \| — \| — \| — \| 90\.00% → 91\.00% \| \+1\.00 pp \|/);
  assert.match(summary, /\| 仪表盘 \| — \| ❌ 场景失败 \| — \| — \| — \| — \|/);
  assert.match(summary, /\| 折线图 · 百万点 · 无采样 \| 9600\.00 ms → 9376\.30 ms \| -223\.70 ms \/ -2\.33% \| 4080\.40 ms \| ➖ \|/);
  assert.doesNotMatch(summary, /widget\/chartBar|widget\/chartRadar|饼图|雷达图|-- line/);
  assert.doesNotMatch(comment, /🏆|🔻|\| (?:差异|趋势|检查) \|/);
  assert.match(summary, /^> .*➖ 持平.*ℹ️/m);
  assert.doesNotMatch(tables, /<details open/);
  assert.match(tables, /<summary>各组件行覆盖率<\/summary>\n\n\| 组件 \| 覆盖率 \| 变化 \|/);
  assert.match(tables, /widget\/chartBar` \| 94\.00% \| ➖ \|/);
  assert.match(tables, /widget\/chartTopo` \| 76\.00% → 75\.00% \| -1\.00 pp \|/);
  assert.match(tables, /widget\/chartRadar` \| 92\.00% \| ℹ️ \|/);
  assert.match(tables, /pie-basic` \| Canvas 绘制 \| 4\.00 ms \| 5\.00 ms \| \+1\.00 ms \/ \+25\.00%/);
  assert.match(tables, /radar-basic` \| 首次绘制 \| — \| 18\.00 ms \| ℹ️/);
});

test('performance status icons appear only in change columns', () => {
  const measured = {
    profile, baselineAt: '2026-12-06T00:00:00Z', scenarios: {
      tested: { median: { firstDrawMs: 75, drawMs: 2, dataMs: 20 }, checked: ['firstDrawMs'], regressions: [] },
      broken: { error: 'no pixels' },
    },
  };
  const comment = renderQualityComment({
    current: { representative: measured, stress: measured }, previous: {},
    statuses: { ...statuses, stress: 'success' }, meta,
  });
  assert.equal(comment.match(/固定基准已匹配。/g)?.length, 2);
  for (const name of ['各组件性能明细', '浏览器压测明细']) {
    const table = comment.split(`<details><summary>${name}</summary>`)[1].split('</details>')[0];
    assert.match(table, /首次绘制 \| — \| 75\.00 ms \| ℹ️ \|/);
    assert.match(table, /Canvas 绘制 \| — \| 2\.00 ms \| ℹ️ \|/);
    assert.match(table, /准备数据 \| — \| 20\.00 ms \| ℹ️ \|/);
    assert.match(table, /场景失败 \| — \| — \| ❌ 场景失败 \|/);
  }
});

test('partial reruns retain reused coverage and never reuse a rerun job’s old report', async () => {
  const { calls, context, github, log } = fakeGitHub();
  context.payload.workflow_run.run_attempt = 2;
  const folder = mkdtempSync(join(tmpdir(), 'quality-rerun-'));
  try {
    const measured = { profile, scenarios: {
      'line-10000': { median: { firstDrawMs: 100 } },
    } };
    const archives = new Map();
    for (const [id, entry, report] of [
      [1, 'coverage.json', { ...coverage(95), tests: { total: 858, passed: 858, failed: 0 } }],
      [2, 'report.json', measured],
    ]) {
      writeFileSync(join(folder, entry), JSON.stringify(report));
      execFileSync('zip', ['-q', `${id}.zip`, entry], { cwd: folder });
      archives.set(id, readFileSync(join(folder, `${id}.zip`)));
    }
    const actions = github.rest.actions;
    actions.downloadArtifact = async ({ artifact_id }) => ({ data: archives.get(artifact_id) });
    actions.listWorkflowRunArtifacts = async () => [
      { name: 'quality-coverage-summary-1', id: 1, size_in_bytes: archives.get(1).length },
      { name: 'quality-performance-representative-2', id: 2, size_in_bytes: archives.get(2).length },
    ];
    actions.listJobsForWorkflowRunAttempt = async ({ attempt_number }) => attempt_number === 2
      ? [
        { name: 'Unit tests', conclusion: 'success', started_at: '2026-12-07T07:08:27Z' },
        { name: 'Browser performance', conclusion: 'success', started_at: '2026-12-07T07:13:44Z', steps: [
        { name: 'Representative scenarios', conclusion: 'success' },
        { name: 'Stress scenarios', conclusion: 'skipped' },
      ] }]
      : [
        { name: 'Unit tests', conclusion: 'success', started_at: '2026-12-07T07:08:27Z' },
        { name: 'Browser performance', conclusion: 'failure', started_at: '2026-12-07T07:08:30Z' },
      ];
    await publishQualityComment(github, context, log);
    assert.match(calls[0].body, /\*\*测试通过\*\* · 858 个用例/);
    assert.match(calls[0].body, /widget\/chartLine` \| 95\.00% \| ℹ️/);
    assert.match(calls[0].body, /line-10000` \| 首次绘制 \| — \| 100\.00 ms/);
    assert.doesNotMatch(calls[0].body, /未生成可读覆盖率/);

    calls.length = 0;
    actions.listJobsForWorkflowRunAttempt = async () => [
      { name: 'Unit tests', conclusion: 'failure' },
      { name: 'Browser performance', conclusion: 'success' },
    ];
    await publishQualityComment(github, context, log);
    assert.match(calls[0].body, /\*\*测试失败\*\*/);
    assert.match(calls[0].body, /未生成可读覆盖率/);
    assert.doesNotMatch(calls[0].body, /858 个用例|95\.00%/);
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
});

test('missing mandatory baselines fail visibly and unsupported zoom is explicit', () => {
  const comment = renderQualityComment({
    current: {
      representative: {
        profile, baselineRequired: true, baselineMissing: ['bar-group/interactionMs'],
        scenarios: {
          'bar-group': { median: { firstDrawMs: 20, interactionMs: 8 }, interaction: { applicable: true }, regressions: [] },
          'scatter-points': { median: { firstDrawMs: 10 }, interaction: { applicable: false }, regressions: [] },
        },
      },
      stress: { profile, scenarios: { 'line-1000000-unsampled': { error: '浏览器场景超过 30 秒' } } },
    },
    previous: {}, statuses: { ...statuses, stress: 'failure' }, meta,
  });
  const main = comment.split('<details>')[0];
  assert.match(main, /❌ 固定基准缺失或指标不完整/);
  assert.match(main, /柱状图 \| 20\.00 ms \| ℹ️ \| 8\.00 ms \| ❌ 缺基准/);
  assert.match(main, /折线图 · 百万点 · 无采样 \| — \| ❌ 超时（30 秒）/);
  assert.match(main, /散点图 \| 10\.00 ms \| ℹ️ \| 不适用 \| —/);
});

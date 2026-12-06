export const marker = '<!-- TVISION_PR_QUALITY -->';

const coverageMetrics = { lines: '行', branches: '分支', statements: '语句', functions: '函数' };
const performanceMetrics = {
  firstDrawMs: '首次绘制', drawMs: 'Canvas 绘制', interactionMs: '缩放重绘',
  dataMs: '准备数据', actionMs: '配置或添加',
};
const sourceLabels = { coverage: '覆盖率', representative: '代表场景', stress: '完整压测' };
const statuses = {
  success: '通过', failure: '失败', timed_out: '超时', cancelled: '取消', skipped: '未运行',
};
const validKey = key => /^[a-z\d_-]{1,64}$/i.test(key);
const number = value => Number.isFinite(value) && value >= 0 && value < 1e12 ? value : null;
const format = (value, unit) => value === null ? '—' : `${value.toFixed(2)}${unit}`;
const coverageRate = item => number(item?.covered) !== null && number(item?.total) > 0 && item.covered <= item.total
  ? Math.floor(item.covered * 10_000 / item.total) / 100 : null;
const percentage = value => typeof value === 'string' && /^(?:100\.00|\d{1,2}\.\d{2})%$/.test(value) ? Number.parseFloat(value) : null;

export function compatiblePerformance(previous, current) {
  return Boolean(previous?.profile && current?.profile
    && JSON.stringify(previous.profile) === JSON.stringify(current.profile));
}

function comparison(label, previous, current, unit, deltaUnit = ' pp') {
  const before = format(previous, unit);
  const after = format(current, unit);
  const change = previous === null || current === null ? null : before === after ? 0 : current - previous;
  const relative = unit === ' ms' && previous > 0;
  const delta = change === null ? null : Number((relative ? 100 * change / previous : change).toFixed(2));
  const suffix = relative ? '%' : deltaUnit;
  return {
    label, previous: before, current: after,
    delta, difference: delta === null ? '—' : `${delta > 0 ? '+' : ''}${format(delta, suffix)}`,
  };
}

function changes(lines, rows) {
  const changed = rows.filter(row => row.delta !== null && row.delta !== 0);
  if (!changed.length) {
    lines.push('没有可比的变化。', '');
    return;
  }
  lines.push('```diff');
  for (const row of changed) {
    lines.push(`${row.delta > 0 ? '++' : '--'} ${row.label}  ${row.previous} → ${row.current} (${row.difference})`);
  }
  lines.push('```', '');
}

function foldedTable(details, title, headers, rows, legend = '') {
  if (!rows.length) return;
  details.push(
    `<details><summary>${title}</summary>`, '',
    `| ${headers.join(' | ')} |`, `| ${headers.map(() => '---').join(' | ')} |`,
    ...rows.map(row => `| ${row.join(' | ')} |`),
    ...(legend ? ['', legend] : []),
    '', '</details>', '',
  );
}

function coverageSection(lines, details, current, before, status) {
  lines.push('### 测试覆盖率', '', `**${statuses[status] ?? '无结果'}**`);
  const tests = current?.tests;
  if (number(tests?.total) !== null && number(tests?.passed) !== null && number(tests?.failed) !== null) {
    lines.push(`${tests.total} 个用例 · ${tests.passed} 个通过状态（含符合预期的失败） · ${tests.failed} 个意外失败`);
  }
  lines.push('');
  if (!current?.coverage?.overall) {
    lines.push('本次未生成可读覆盖率，请查看运行日志。', '');
    return;
  }

  const overall = Object.entries(coverageMetrics).map(([key, name]) => comparison(
    `全仓${name}覆盖率`, coverageRate(before?.coverage?.overall?.[key]), coverageRate(current.coverage.overall[key]), '%',
  ));
  const previousRows = Array.isArray(before?.coverage?.rows) ? before.coverage.rows : [];
  const components = (Array.isArray(current.coverage.rows) ? current.coverage.rows : [])
    .filter(row => typeof row?.component === 'string' && /^(?:widget|component)\/[a-z\d_-]{1,64}$/i.test(row.component))
    .slice(0, 100).map(row => {
      const prior = previousRows.find(item => item?.component === row.component);
      return {
        ...comparison(row.component, percentage(prior?.['line coverage']), percentage(row['line coverage']), '%'),
        goal: row.status === 'met' ? '✅' : row.status === 'open' ? '❌' : '—',
      };
    });

  changes(lines, [...overall, ...components]);
  const columns = ['上次覆盖率', '本次覆盖率', '差异'];
  foldedTable(details, '全仓覆盖率', ['指标', ...columns],
    overall.map(row => [row.label, row.previous, row.current, row.difference]));
  foldedTable(details, '各组件行覆盖率', ['组件', ...columns, '目标'],
    components.map(row => [`\`${row.label}\``, row.previous, row.current, row.difference, row.goal]));
}

function performanceSection(lines, details, title, current, before, status) {
  lines.push(`**${title} · ${statuses[status] ?? '无结果'}**`, '');
  if (status === 'skipped') {
    lines.push('本次未运行。给 PR 添加 `performance:stress` 标签可触发压力测试。', '');
    return;
  }
  if (!current?.scenarios || typeof current.scenarios !== 'object') {
    lines.push('本次未生成可读性能数据，请查看运行日志。', '');
    return;
  }
  const prior = compatiblePerformance(before, current) ? before : null;
  if (!prior) lines.push('没有同采样配置和浏览器环境的历史通过数据。', '');
  if (!current.baselineAt) lines.push('尚未配置此环境的固定基准，本次仅观察耗时。', '');

  const rows = [];
  const failures = new Set();
  for (const [scenario, sample] of Object.entries(current.scenarios).slice(0, 50)) {
    if (!validKey(scenario)) continue;
    if (sample?.error) {
      failures.add(scenario);
      rows.push({ scenario, metric: '场景失败', previous: '—', current: '—', difference: '—', result: '❌' });
      continue;
    }
    for (const [key, metric] of Object.entries(performanceMetrics)) {
      const now = number(sample?.median?.[key]);
      if (now === null) continue;
      const regressed = Array.isArray(sample?.regressions) && sample.regressions.includes(key);
      if (regressed) failures.add(scenario);
      const checked = Array.isArray(sample?.checked) && sample.checked.includes(key);
      rows.push({
        ...comparison(`${scenario} · ${metric}`, number(prior?.scenarios?.[scenario]?.median?.[key]), now, ' ms', ' ms'),
        scenario, metric, result: regressed ? '❌' : checked ? '✅' : 'ℹ️',
      });
    }
  }
  if (failures.size) {
    lines.push(`失败或回退场景 ${[...failures].map(id => `\`${id}\``).join('、')}，详见运行日志。`, '');
  }
  if (rows.length) changes(lines, rows.filter(row => 'delta' in row));
  else lines.push('没有可展示的采样，请查看运行日志。', '');
  foldedTable(details, title === '代表场景' ? '各组件性能明细' : '浏览器压测明细',
    ['场景', '指标', '上次', '本次', '差异', '结果'],
    rows.map(row => [`\`${row.scenario}\``, row.metric, row.previous, row.current, row.difference, row.result]),
    '✅ 通过门槛 · ❌ 回退或场景失败 · ℹ️ 仅记录');
}

export function renderQualityComment({ current, previous, statuses: jobStatuses, meta }) {
  const sources = Object.entries(previous.sources ?? {}).map(([kind, source]) =>
    `[${sourceLabels[kind]} · ${source.event === 'push' ? '目标分支' : '本 PR'}](${source.url})`);
  const lines = [
    marker,
    `<!-- quality-run:${meta.runNumber}:${meta.attempt} -->`,
    '## TVision 测试与性能报告',
    '',
    `提交 \`${meta.sha.slice(0, 12)}\` · [本次运行与报告附件](${meta.runUrl})`,
    sources.length ? `历史成功结果 ${sources.join(' · ')}` : '暂无可比的历史成功报告。',
    '',
  ];
  const details = [];
  coverageSection(lines, details, current.coverage, previous.coverage, jobStatuses.coverage);
  lines.push('### 浏览器性能', '');
  if (jobStatuses.diagnostic && jobStatuses.diagnostic !== 'skipped') {
    lines.push(`**百万点无采样折线诊断 · ${statuses[jobStatuses.diagnostic] ?? '无结果'}**`, '',
      '本次仅运行该场景的诊断，阶段和资源占用见运行附件。', '');
  } else {
    performanceSection(lines, details, '代表场景', current.representative, previous.representative, jobStatuses.representative);
    performanceSection(lines, details, '浏览器压测', current.stress, previous.stress, jobStatuses.stress);
  }
  return lines.concat(details).join('\n');
}

export const marker = '<!-- TVISION_PR_QUALITY -->';

const coverageMetrics = { lines: '行', branches: '分支', statements: '语句', functions: '函数' };
const performanceMetrics = {
  firstDrawMs: '首次绘制', drawMs: 'Canvas 绘制', interactionMs: '缩放重绘',
  dataMs: '准备数据', actionMs: '配置或添加',
};
const representativeComponents = {
  'line-10000': ['widget/chartLine', '折线图'],
  'bar-group': ['widget/chartBar', '柱状图'],
  'flame-stack': ['widget/chartFlame', '火焰图'],
  'funnel-basic': ['widget/chartFunnel', '漏斗图'],
  'gauge-basic': ['widget/chartGauge', '仪表盘'],
  'hbar-basic': ['widget/chartHBar', '横向柱状图'],
  'heatmap-basic': ['widget/chartHeatMap', '热力图'],
  'liquidfill-basic': ['widget/chartLiquidFill', '水球图'],
  'pie-basic': ['widget/chartPie', '饼图'],
  'radar-basic': ['widget/chartRadar', '雷达图'],
  'sankey-basic': ['widget/chartSankey', '桑基图'],
  'wordcloud-basic': ['widget/chartWordcloud', '词云'],
  'topo-grid-1024': ['widget/chartTopo', '拓扑图'],
  'scatter-points': ['widget/chartScatter', '散点图'],
  'treemap-nested': ['widget/chartTreemap', '矩形树图'],
  'wordcloud-shape-mask': ['widget/chartWordcloudShape', '异形词云'],
  'swimlane-status': ['widget/swimLane', '泳道图'],
  'map-regions': ['widget/chartMap', '地图'],
};
const componentLabels = new Map(Object.values(representativeComponents));
const stressLabels = {
  'line-100000-unsampled': '折线图 · 10 万点 · 无采样',
  'line-1000000-unsampled': '折线图 · 百万点 · 无采样',
  'line-100000-sampled': '折线图 · 10 万点 · 采样',
  'line-1000000-sampled': '折线图 · 百万点 · 采样',
  'topo-grid-10000': '拓扑图 · 万节点',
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
    change, delta, relative, difference: delta === null ? '—' : `${delta > 0 ? '+' : ''}${format(delta, suffix)}`,
  };
}

function trend(change, lowerIsBetter = false) {
  if (change === null) return 'ℹ️';
  if (change === 0) return '➖';
  return (change < 0) === lowerIsBetter ? '🏆' : '🔻';
}

function performanceDifference(row) {
  const sign = row.change > 0 ? '+' : '-';
  const difference = `${sign}${format(Math.abs(row.change), ' ms')}`;
  return row.relative ? `${difference} / ${sign}${format(Math.abs(row.delta), '%')}` : difference;
}

function performanceChangeCell(row) {
  if (row.error) return '❌';
  const details = row.change === null ? '无可比数据'
    : row.change === 0 ? '持平'
      : performanceDifference(row);
  return `${trend(row.change, true)} ${details}${row.regressed ? ' ❌' : row.missingBaseline ? ' ❌ 缺基准' : ''}`;
}

function changes(lines, rows) {
  const changed = rows.filter(row => row.delta !== null && row.delta !== 0);
  if (!changed.length) return;
  lines.push('```diff');
  for (const row of changed) {
    lines.push(`${row.delta > 0 ? '++' : '--'} ${row.label}  ${row.previous} → ${row.current} (${row.difference}) ${trend(row.change)}`);
  }
  lines.push('```', '');
}

function table(headers, rows) {
  return [
    `| ${headers.join(' | ')} |`, `| ${headers.map(() => '---').join(' | ')} |`,
    ...rows.map(row => `| ${row.join(' | ')} |`),
  ];
}

function foldedTable(details, title, headers, rows) {
  if (!rows.length) return;
  details.push(
    `<details><summary>${title}</summary>`, '',
    ...table(headers, rows),
    '', '</details>', '',
  );
}

function coverageCell(row) {
  if (!row) return 'ℹ️ —';
  const value = row.change ? `${row.previous} → ${row.current}` : row.current;
  return `${trend(row.change)} ${value}`;
}

function coverageSection(lines, details, current, before, status) {
  const summary = [`**测试${statuses[status] ?? '无结果'}**`];
  const tests = current?.tests;
  if (number(tests?.total) !== null) summary.push(`${tests.total} 个用例`);
  if (number(tests?.failed) > 0) summary.push(`${tests.failed} 个意外失败`);
  lines.push(summary.join(' · '), '');
  if (!current?.coverage?.overall) {
    lines.push('本次未生成可读覆盖率，请查看运行日志。', '');
    return [];
  }

  const overall = Object.entries(coverageMetrics).map(([key, name]) => comparison(
    `全仓${name}覆盖率`, coverageRate(before?.coverage?.overall?.[key]), coverageRate(current.coverage.overall[key]), '%',
  ));
  const previousRows = Array.isArray(before?.coverage?.rows) ? before.coverage.rows : [];
  const components = (Array.isArray(current.coverage.rows) ? current.coverage.rows : [])
    .filter(row => typeof row?.component === 'string' && /^(?:widget|component)\/[a-z\d_-]{1,64}$/i.test(row.component))
    .slice(0, 100).map(row => {
      const prior = previousRows.find(item => item?.component === row.component);
      return comparison(row.component, percentage(prior?.['line coverage']), percentage(row['line coverage']), '%');
    });

  changes(lines, overall);
  foldedTable(details, '全仓覆盖率', ['指标', '上次覆盖率', '本次覆盖率', '变化'],
    overall.map(row => [row.label, row.previous, row.current, trend(row.change)]));
  foldedTable(details, '各组件行覆盖率', ['组件', '覆盖率'],
    components.map(row => [`\`${row.label}\``, coverageCell(row)]));
  return components;
}

function performanceCell(row) {
  if (!row) return '—';
  const icon = trend(row.change, true);
  const warning = row.regressed ? ' ❌' : row.missingBaseline ? ' ❌ 缺基准' : '';
  if (!row.change) return `${icon} ${row.current}${warning}`;
  return `${icon} ${row.previous} → ${row.current}（${performanceDifference(row)}）${warning}`;
}

function performanceSection(lines, details, title, current, before, status, coverageRows) {
  const stress = coverageRows === undefined;
  const hasReport = status !== 'skipped' && current?.scenarios && typeof current.scenarios === 'object';
  const prior = hasReport && compatiblePerformance(before, current) ? before : null;
  lines.push(`### ${title} · ${statuses[status] ?? '无结果'}`, '');
  if (hasReport) {
    if (!prior) lines.push('没有同采样配置和浏览器环境的历史通过数据。', '');
    if (current.baselineRequired && current.baselineMissing?.length) {
      lines.push('❌ 固定基准缺失或指标不完整，本次检查失败。需要复测后提交此环境的基准。', '');
    } else if (!current.baselineAt) {
      lines.push('本次没有匹配的固定基准。', '');
    } else {
      lines.push('固定基准已匹配。', '');
    }
  } else if (status !== 'skipped') {
    lines.push('本次未生成可读性能数据，请查看运行日志。', '');
  }

  const rows = [];
  const scenarios = new Map();
  for (const [scenario, sample] of Object.entries(hasReport ? current.scenarios : {}).slice(0, 50)) {
    if (!validKey(scenario)) continue;
    const [component, label] = Object.hasOwn(representativeComponents, scenario) && !stress
      ? representativeComponents[scenario]
      : [scenario, Object.hasOwn(stressLabels, scenario) ? stressLabels[scenario] : `\`${scenario}\``];
    if (sample?.error) {
      rows.push({ scenario, metric: '场景失败', previous: '—', current: '—', error: true });
      scenarios.set(component, { label, failed: true, error: true, timedOut: String(sample.error).includes('30 秒') });
      continue;
    }
    const metrics = {};
    for (const [key, metric] of Object.entries(performanceMetrics)) {
      const now = number(sample?.median?.[key]);
      if (now === null) continue;
      const regressed = Array.isArray(sample?.regressions) && sample.regressions.includes(key);
      metrics[key] = {
        ...comparison(`${scenario} · ${metric}`, number(prior?.scenarios?.[scenario]?.median?.[key]), now, ' ms', ' ms'),
        scenario, metric, regressed,
        missingBaseline: current.baselineRequired && current.baselineMissing?.includes(`${scenario}/${key}`),
      };
    }
    const entries = Object.values(metrics);
    if (!entries.length) continue;
    rows.push(...entries);
    const { firstDrawMs: first, interactionMs: zoom, ...secondary } = metrics;
    const secondaryFailures = Object.values(secondary).filter(row => row.regressed || row.missingBaseline)
      .map(row => `${row.metric} ❌${row.missingBaseline ? ' 缺基准' : ''}`);
    const failed = Boolean(first?.regressed || zoom?.regressed || first?.missingBaseline || zoom?.missingBaseline || secondaryFailures.length);
    scenarios.set(component, { label, first, zoom, interaction: sample.interaction, failed, secondaryFailures });
  }

  for (const coverage of coverageRows ?? []) {
    const rendered = scenarios.get(coverage.label);
    if (rendered) {
      rendered.coverage = coverage;
    } else if (coverage.change) {
      scenarios.set(coverage.label, {
        label: componentLabels.get(coverage.label) ?? `\`${coverage.label}\``,
        coverage,
      });
    }
  }

  const summary = [...scenarios.values()].filter(row =>
    stress || !prior || (current?.baselineRequired && current?.baselineMissing?.length) || row.failed || row.first?.change || row.zoom?.change || row.coverage?.change);
  if (!stress) {
    const sortChange = row => row.first?.change || row.zoom?.change || 0;
    summary.sort((a, b) => Number(Boolean(b.failed)) - Number(Boolean(a.failed)) || sortChange(b) - sortChange(a));
  }
  if (summary.length) {
    const headers = [stress ? '压测场景' : '组件', '首次绘制', '缩放重绘'];
    if (!stress) headers.push('覆盖率');
    lines.push(...table(headers, summary.map(row => {
      const { coverage } = row;
      const failure = row.timedOut ? '❌ 超时（30 秒）' : '❌ 场景失败';
      const cells = [
        [row.label, ...(row.secondaryFailures ?? [])].join('<br>'),
        row.error ? failure : performanceCell(row.first),
        row.interaction?.applicable === false ? '不适用' : performanceCell(row.zoom),
      ];
      if (!stress) cells.push(coverageCell(coverage));
      return cells;
    })), '');
    if (summary.some(row => row.failed)) lines.push('失败或回退原因见运行日志和下方明细。', '');
  } else if (hasReport) {
    lines.push(rows.length ? '主要指标没有可比变化，完整数据见折叠明细。' : '没有可展示的采样，请查看运行日志。', '');
  }
  foldedTable(details, stress ? '浏览器压测明细' : '各组件性能明细',
    ['场景', '指标', '上次', '本次', '变化'],
    rows.map(row => [`\`${row.scenario}\``, row.metric, row.previous, row.current, performanceChangeCell(row)]));
}

export function renderQualityComment({ current, previous, statuses: jobStatuses, meta }) {
  const byRun = new Map();
  for (const [kind, source] of Object.entries(previous.sources ?? {})) {
    if (!byRun.has(source.url)) {
      byRun.set(source.url, [source.event === 'push' ? '目标分支' : '本 PR']);
    }
    byRun.get(source.url).push(sourceLabels[kind]);
  }
  const sources = [...byRun].map(([url, [branch, ...labels]]) => `[${branch} · ${labels.join('、')}](${url})`);
  const lines = [
    marker,
    `<!-- quality-run:${meta.runNumber}:${meta.attempt} -->`,
    '## TVision 测试与性能报告',
    '',
    `提交 \`${meta.sha.slice(0, 12)}\` · [CI 与报告](${meta.runUrl})`,
    sources.length ? `对比来源 ${sources.join(' · ')}` : '暂无历史对比',
    '',
  ];
  const details = [];
  const coverageRows = coverageSection(lines, details, current.coverage, previous.coverage, jobStatuses.coverage);
  performanceSection(lines, details, '代表场景', current.representative, previous.representative, jobStatuses.representative, coverageRows);
  performanceSection(lines, details, '完整压测', current.stress, previous.stress, jobStatuses.stress);
  lines.push('> 🏆 优化 · 🔻 下降 · ➖ 持平 · ℹ️ 无可比数据 · ❌ 固定基准超限或场景失败', '');
  return lines.concat(details).join('\n');
}

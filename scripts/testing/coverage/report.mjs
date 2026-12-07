import { readFile } from 'node:fs/promises';
import { relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const sourceRoot = fileURLToPath(new URL('../../../packages/tvision-charts/src/', import.meta.url));
const reportUrl = new URL('../../../coverage/coverage-final.json', import.meta.url);
const chartLineTarget = 90;
const sharedComponentLineTarget = 95;
const percent = (hits, total) => (total ? `${(100 * hits / total).toFixed(2)}%` : '—');

function count(hits) {
  return { covered: hits.filter(value => value > 0).length, total: hits.length };
}

function addMetrics(target, source) {
  for (const [metric, { covered, total }] of Object.entries(source)) {
    target[metric] ??= { covered: 0, total: 0 };
    target[metric].covered += covered;
    target[metric].total += total;
  }
}

export function summarizeCoverage(report) {
  const groups = new Map();
  const overall = {};

  for (const coverage of Object.values(report)) {
    // Istanbul uses the highest statement count when several statements share a line.
    const lineHits = new Map();
    for (const [id, { start }] of Object.entries(coverage.statementMap)) {
      lineHits.set(start.line, Math.max(lineHits.get(start.line) ?? 0, coverage.s[id]));
    }
    const metrics = {
      lines: count([...lineHits.values()]),
      branches: count(Object.values(coverage.b).flat()),
      statements: count(Object.values(coverage.s)),
      functions: count(Object.values(coverage.f)),
    };
    addMetrics(overall, metrics);

    const [category, component, ...filePath] = relative(sourceRoot, coverage.path).split(sep);
    if (!['component', 'widget'].includes(category) || !filePath.length) continue;

    const group = `${category}/${component}`;
    const totals = groups.get(group) ?? {};
    addMetrics(totals, metrics);
    groups.set(group, totals);
  }

  const rows = Array.from(groups)
    .sort(([left], [right]) => left.localeCompare(right))
    .map(([group, { lines, branches }]) => {
      const isChart = group.startsWith('widget/');
      const target = isChart ? chartLineTarget : sharedComponentLineTarget;
      const ratio = 100 * lines.covered;
      const required = target * lines.total;
      const meetsTarget = lines.total > 0 && (isChart ? ratio > required : ratio >= required);
      return {
        component: group,
        lines: `${lines.covered}/${lines.total}`,
        'line coverage': percent(lines.covered, lines.total),
        'branch coverage': percent(branches.covered, branches.total),
        'line target': isChart ? `>${target}%` : `≥${target}%`,
        status: meetsTarget ? 'met' : 'open',
      };
    });

  return { files: Object.keys(report).length, overall, rows };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const { rows } = summarizeCoverage(JSON.parse(await readFile(reportUrl, 'utf8')));
    if (!rows.length) throw new Error('The coverage report contains no core components.');
    console.table(rows);
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
    console.error('Run pnpm test:coverage to generate coverage/coverage-final.json.');
    process.exitCode = 1;
  }
}

import { readFile } from 'node:fs/promises';
import { relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const sourceRoot = fileURLToPath(new URL('../packages/tvision-charts/src/', import.meta.url));
const reportUrl = new URL('../coverage/coverage-final.json', import.meta.url);
const chartLineTarget = 90;
const sharedComponentLineTarget = 95;
let report;

try {
  report = JSON.parse(await readFile(reportUrl, 'utf8'));
} catch (error) {
  if (error.code !== 'ENOENT') throw error;
  console.error('Run pnpm test:coverage to generate coverage/coverage-final.json.');
  process.exit(1);
}

const groups = new Map();
for (const coverage of Object.values(report)) {
  const [category, component, ...filePath] = relative(sourceRoot, coverage.path).split(sep);
  if (!['component', 'widget'].includes(category) || !filePath.length) continue;

  // Istanbul reports the highest statement count when several statements share one line.
  const lineHits = new Map();
  for (const [id, { start }] of Object.entries(coverage.statementMap)) {
    lineHits.set(start.line, Math.max(lineHits.get(start.line) ?? 0, coverage.s[id]));
  }
  const group = `${category}/${component}`;
  const totals = groups.get(group) ?? { lineHits: 0, lines: 0, branchHits: 0, branches: 0 };
  const branches = Object.values(coverage.b).flat();

  totals.lineHits += Array.from(lineHits.values()).filter((hits) => hits > 0).length;
  totals.lines += lineHits.size;
  totals.branchHits += branches.filter((hits) => hits > 0).length;
  totals.branches += branches.length;
  groups.set(group, totals);
}

const percent = (hits, total) => (total ? `${(100 * hits / total).toFixed(2)}%` : '—');
const rows = Array.from(groups)
  .sort(([left], [right]) => left.localeCompare(right))
  .map(([group, { lineHits, lines, branchHits, branches }]) => {
    const isChart = group.startsWith('widget/');
    const target = isChart ? chartLineTarget : sharedComponentLineTarget;
    const meetsTarget = lines > 0 && (isChart ? 100 * lineHits > target * lines : 100 * lineHits >= target * lines);
    return {
      component: group,
      lines: `${lineHits}/${lines}`,
      'line coverage': percent(lineHits, lines),
      'branch coverage': percent(branchHits, branches),
      'line target': isChart ? `>${target}%` : `≥${target}%`,
      status: meetsTarget ? 'met' : 'open',
    };
  });

if (rows.length === 0) {
  console.error('The coverage report contains no core components. Run pnpm test:coverage.');
  process.exit(1);
}

console.table(rows);

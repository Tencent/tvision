import { isDeepStrictEqual } from 'node:util';

const metrics = ['lines', 'branches', 'functions', 'statements'];
const groups = { widget: '📈 Chart Components', component: '🧩 Shared Components' };

function components(summary) {
  const totals = new Map();
  for (const [file, counts] of Object.entries(summary)) {
    const match = file.replaceAll('\\', '/').match(/(?:^|\/)packages\/tvision-charts\/src\/(widget|component)\/([\w-]+)\//);
    if (!match) continue;
    const key = match.slice(1).join('/');
    if (!totals.has(key)) totals.set(key, { covered: 0, total: 0 });
    const item = totals.get(key);
    item.covered += counts.lines.covered;
    item.total += counts.lines.total;
  }
  return totals;
}

function rate(count) {
  return count?.total > 0 ? count.covered * 100 / count.total : null;
}

function compare(label, before, after, duration = false) {
  const unit = duration ? ' ms' : '%';
  const format = value => value == null ? '—' : value.toFixed(2) + unit;
  let difference = '—';
  if (before != null && after != null) {
    const delta = Number((after - before).toFixed(2));
    const improved = duration ? delta < 0 : delta > 0;
    const dot = improved ? '🟢' : '🔴';
    difference = delta === 0 ? '0.00' : `${dot} ${delta > 0 ? '+' : ''}${delta.toFixed(2)}`;
  }
  return `| ${label} | ${format(before)} | ${format(after)} | ${difference} |`;
}

// GitHub Markdown allows image dimensions but strips inline SVG and CSS.
function progress(value, assets) {
  if (value == null) return '—';
  const color = value >= 90 ? 'green' : value >= 70 ? 'yellow' : 'red';
  const width = value > 0 && value < 100 ? Math.max(1, Math.min(99, Math.round(value))) : value;
  const segment = (name, size) => size
    ? `<img src="${assets}/${name}.svg" width="${size}" height="10" alt="">`
    : '';
  return segment(color, width) + segment('track', 100 - width);
}

function table(label, base, rows, withProgress = false) {
  const first = withProgress ? `${label} | Progress` : label;
  const align = withProgress ? ':--- | :---' : ':---';
  return [`| ${first} | ${base} | Current | Change |`, `| ${align} | ---: | ---: | ---: |`, ...rows].join('\n');
}

function details(title, rows) {
  return `<details>\n<summary>${title}</summary>\n\n${rows}\n\n</details>`;
}

// #30 stores elapsed times by scenario. Compare only identical benchmark profiles.
function performanceSection({ baseline, current }) {
  if (!current?.scenarios) return '';
  const comparable = current.profile && isDeepStrictEqual(baseline?.profile, current.profile);
  const rows = [];
  for (const [id, result] of Object.entries(current.scenarios)) {
    if (!/^[\w-]+$/.test(id)) continue;
    const previous = comparable ? baseline.scenarios?.[id]?.median : null;
    if (result.error) {
      rows.push(`| ${id} | — | ❌ Failed | — |`);
      continue;
    }
    for (const key of ['firstDrawMs', 'drawMs', 'interactionMs']) {
      if (Number.isFinite(result.median?.[key])) {
        rows.push(compare(`${id} · ${key}`, previous?.[key], result.median[key], true));
      }
    }
  }
  if (!rows.length) return '';
  const note = comparable ? '' : 'No matching baseline profile.\n\n';
  return details('⏱️ Performance', note + table('Scenario · median (ms)', 'Baseline', rows));
}

export function renderReport({ current, baseline, tests, base = 'develop', assets, performance, runUrl, downloadUrl }) {
  const before = components(baseline ?? {});
  const after = components(current);
  const sections = [
    '## 📊 Test Coverage Report',
    `✅ ${tests.passed} tests passed · ${tests.files} test files`,
    baseline ? '' : 'Baseline unavailable. Changes are omitted.',
    table('Coverage', base, metrics.map(key =>
      compare(key[0].toUpperCase() + key.slice(1), rate(baseline?.total[key]), rate(current.total[key])))),
  ];
  for (const [group, title] of Object.entries(groups)) {
    const keys = [...new Set([...after.keys(), ...before.keys()])].filter(key => key.startsWith(group + '/')).sort();
    if (!keys.length) continue;
    const rows = keys.map(key => {
      const value = rate(after.get(key));
      const name = key.split('/')[1];
      const label = assets ? `${name} | ${progress(value, assets)}` : name;
      return compare(label, rate(before.get(key)), value);
    });
    sections.push(details(`${title} (${keys.length})`, table('Line coverage', base, rows, Boolean(assets))));
  }
  sections.push('_Coverage change in percentage points (pp)._');
  if (performance) sections.push(performanceSection(performance));
  sections.push([
    runUrl && `[📄 Full Coverage Report](${runUrl})`,
    downloadUrl && `[📦 Download Report](${downloadUrl})`,
  ].filter(Boolean).join(' · '));
  return sections.filter(Boolean).join('\n\n');
}

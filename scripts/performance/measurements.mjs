export const gate = new Set(['firstDrawMs', 'drawMs', 'interactionMs', 'updateMs', 'resizeMs']);

export function summarize(runs) {
  return Object.fromEntries(Object.keys(runs[0]).map(key => {
    const sorted = runs.map(run => run[key]).sort((a, b) => a - b);
    const middle = Math.floor(sorted.length / 2);
    return [key, sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2];
  }));
}

export function regressions(baseline, current, thresholds, initial = current) {
  if (!baseline) return [];
  return Object.keys(current).filter(key => {
    const before = baseline[key];
    return gate.has(key) && Number.isFinite(before)
      && [initial[key], current[key]].every(value =>
        Number.isFinite(value)
        && value - before > before * thresholds.ratio
        && value - before > thresholds.milliseconds);
  });
}

const operations = [
  ['First draw', 'firstDrawMs', 'firstDrawCount'],
  ['Update', 'updateMs', 'updateDrawCount'],
  ['Resize', 'resizeMs', 'resizeDrawCount'],
  ['Zoom', 'interactionMs', 'interactionDrawCount'],
];

export function operationTable(current) {
  const rows = [
    '### Chart operations · median ms / draws',
    '',
    '| Scenario | ' + operations.map(([title]) => title).join(' | ') + ' |',
    '| --- | ---: | ---: | ---: | ---: |',
  ];
  for (const [id, { median, error }] of Object.entries(current.scenarios)) {
    const cells = operations.map(([, time, count]) => {
      if (error) return 'Failed';
      return median?.[count] == null ? '—' : median[time].toFixed(1) + ' / ' + median[count];
    });
    rows.push('| ' + id + ' | ' + cells.join(' | ') + ' |');
  }
  return rows.join('\n') + '\n';
}

// Draw counts are diagnostic. Never apply millisecond thresholds to them.
export function drawWarnings(baseline, current) {
  const warnings = [];
  for (const [id, scenario] of Object.entries(current.scenarios)) {
    const keys = ['drawCount', ...operations.map(([, , key]) => key)];
    for (const key of keys) {
      const count = scenario.median?.[key];
      const before = baseline?.scenarios[id]?.median?.[key];
      if (!(count > 1)) continue;
      const change = count > before ? 'increased' : 'multiple draws';
      warnings.push({ id: key === 'drawCount' ? id : id + ' · ' + key, before, count, change });
    }
  }
  return warnings;
}

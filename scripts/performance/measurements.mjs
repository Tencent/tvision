export const gate = new Set(['firstDrawMs', 'drawMs', 'interactionMs', 'updateMs', 'resizeMs']);

export function summarize(runs) {
  return Object.fromEntries(Object.keys(runs[0]).map(key => {
    const sorted = runs.map(run => run[key]).sort((a, b) => a - b);
    const middle = Math.floor(sorted.length / 2);
    return [key, sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2];
  }));
}

function change(before, after, thresholds) {
  if (!Number.isFinite(before) || before <= 0 || !Number.isFinite(after)) return null;
  const delta = after - before;
  return Math.abs(delta) > Math.max(before * thresholds.ratio, thresholds.milliseconds) ? Math.sign(delta) : 0;
}

// Keep the first pair for display. Compare each repeat against its own baseline.
export async function measurePair(measureBase, measureCurrent, thresholds, identical = false) {
  const baseline = await measureBase?.();
  const current = await measureCurrent();
  current.regressions = [];
  current.unstable = [];
  const first = [...gate].map(key => [key, change(baseline?.median?.[key], current.median?.[key], thresholds)]);
  if (first.some(([, direction]) => direction)) {
    current.retry = await measureCurrent();
    baseline.retry = await measureBase();
    const failure = current.retry.error || baseline.retry.error;
    if (failure) {
      current.error = 'ABBA retry failed: ' + failure;
    } else {
      for (const [key, direction] of first) {
        if (direction == null) continue;
        const repeat = change(baseline.retry.median?.[key], current.retry.median?.[key], thresholds);
        if (repeat !== direction || (identical && direction !== 0)) current.unstable.push(key);
        else if (direction === 1) current.regressions.push(key);
      }
    }
  }
  return { baseline, current };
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

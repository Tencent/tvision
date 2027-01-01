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

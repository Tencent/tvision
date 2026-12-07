import { createHash } from 'node:crypto';
import { readFile, rename, writeFile } from 'node:fs/promises';

export const gate = new Set(['firstDrawMs', 'drawMs', 'interactionMs']);
export const hash = value => createHash('sha256').update(value).digest('hex').slice(0, 12);
export const profileKey = profile => `${profile.suite}-${hash(JSON.stringify(profile))}`;

export async function readJson(file) {
  try {
    return JSON.parse(await readFile(file, 'utf8'));
  } catch (error) {
    if (error.code === 'ENOENT') return null;
    throw error;
  }
}

export async function writeJson(file, value) {
  const temporary = `${file}.${process.pid}.tmp`;
  await writeFile(temporary, `${JSON.stringify(value, null, 2)}\n`);
  await rename(temporary, file);
}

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

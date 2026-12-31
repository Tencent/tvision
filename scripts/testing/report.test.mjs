import assert from 'node:assert/strict';
import test from 'node:test';
import { renderReport } from './report.mjs';

const tests = { passed: 12, files: 3 };
function counts(covered, total) {
  const metric = { covered, total };
  return { lines: metric, functions: metric, statements: metric, branches: metric };
}
const root = '/project/packages/tvision-charts/src';
const current = {
  total: counts(7, 10),
  [`${root}/widget/chartLine/a.ts`]: counts(1, 1),
  [`${root}/widget/chartLine/sub/b.ts`]: counts(4, 7),
  [`${root}/component/legend/c.ts`]: counts(2, 2),
};
const baseline = {
  total: counts(5, 10),
  [`${root}/widget/chartLine/a.ts`]: counts(4, 5),
  [`${root}/widget/old/d.ts`]: counts(1, 5),
};

test('aggregates by line counts and preserves added and removed components', () => {
  const body = renderReport({ tests, current, baseline, runUrl: 'run', downloadUrl: 'zip' });
  assert.match(body, /12 tests passed · 3 test files/);
  assert.ok(body.includes('| Lines | 50.00% | 70.00% | 🟢 +20.00 |'));
  assert.ok(body.includes('| chartLine | 80.00% | 62.50% | 🔴 -17.50 |'));
  assert.ok(body.includes('| old | 20.00% | — | — |'));
  assert.ok(body.includes('| legend | — | 100.00% | — |'));
  assert.match(body, /Chart Components \(2\)/);
  assert.match(body, /Shared Components \(1\)/);
  assert.match(body, /Full Coverage Report\]\(run\).*Download Report\]\(zip\)/);
  assert.doesNotMatch(body, /Performance/);
});

test('missing baseline and empty counts are not zero coverage', () => {
  const body = renderReport({ tests, current: { total: counts(0, 0) } });
  assert.match(body, /Baseline unavailable/);
  assert.ok(body.includes('| Branches | — | — | — |'));
  assert.doesNotMatch(body, /NaN|Infinity|<details>/);
});

test('elapsed time uses the opposite direction and requires a matching profile', () => {
  const sample = (cpu, firstDrawMs) => ({
    profile: { cpu, samples: 5 },
    scenarios: { line: { median: { firstDrawMs } }, map: { error: 'timeout' } },
  });
  const compare = cpu => renderReport({ tests, current, baseline, performance: {
    baseline: sample('a', 12), current: sample(cpu, 10),
  } });
  assert.match(compare('a'), /12.00 ms \| 10.00 ms \| 🟢 -2.00/);
  assert.match(compare('a'), /❌ Failed/);
  assert.match(compare('b'), /No matching baseline profile/);
  assert.doesNotMatch(compare('b'), /12.00 ms/);
});

test('component bars use current line coverage and keep exact percentages in text', () => {
  const assets = 'https://example.org/progress';
  for (const [value, color, width] of [
    [0, 'track', 0], [0.1, 'red', 1], [69.9, 'red', 70], [70, 'yellow', 70],
    [89.9, 'yellow', 90], [90, 'green', 90], [99.9, 'green', 99], [100, 'green', 100],
  ]) {
    const metric = counts(Math.round(value * 10), 1000);
    const body = renderReport({ tests, baseline, assets, current: {
      total: metric, [`${root}/widget/chartLine/a.ts`]: metric,
    } });
    const row = body.split('\n').find(line => line.startsWith('| chartLine |'));
    assert.ok(row.includes(`${assets}/${color}.svg"`));
    assert.ok(row.includes(`| ${value.toFixed(2)}% |`));
    const sizes = [...row.matchAll(/width="(\d+)"/g)].map(match => Number(match[1]));
    assert.deepEqual(sizes, [width, 100 - width].filter(Boolean));
    assert.ok(body.includes('| old | — | 20.00% | — | — |'));
    assert.doesNotMatch(body.split('<details>')[0], /<img|Progress/);
  }
});

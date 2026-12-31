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
  const assets = 'https://example.org/scripts/testing';
  for (const [value, x, y] of [
    [0, '100.00', 0], [3.73, '96.27', 0], [69.99, '30.01', 0], [70, '30.00', 10],
    [89.99, '10.01', 10], [90, '10.00', 20], [99.99, '0.01', 20], [100, '0.00', 20],
  ]) {
    const metric = counts(Math.round(value * 100), 10000);
    const body = renderReport({ tests, baseline, assets, current: {
      total: metric, [`${root}/widget/chartLine/a.ts`]: metric,
    } });
    const row = body.split('\n').find(line => line.startsWith('| chartLine |'));
    assert.equal(row.match(/<img /g).length, 1);
    assert.ok(row.includes(`${assets}/progress.svg#svgView(viewBox(${x},${y},100,10))" width="100" height="10"`));
    assert.ok(row.includes(`| ${value.toFixed(2)}% |`));
    assert.ok(body.includes('| old | — | 20.00% | — | — |'));
    assert.doesNotMatch(body.split('<details>')[0], /<img|Progress/);
  }
});

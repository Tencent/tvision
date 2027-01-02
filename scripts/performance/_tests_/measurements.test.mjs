import assert from 'node:assert/strict';
import { test } from 'node:test';
import { drawWarnings, operationTable, measurePair, summarize } from '../measurements.mjs';

const thresholds = { ratio: 0.15, milliseconds: 5 };

async function compare(a, b, b2, a2, identical = false) {
  const order = [];
  const read = (name, rows) => async () => {
    order.push(name);
    const median = rows.shift();
    assert.ok(median);
    return median.error ? median : { median };
  };
  const pair = await measurePair(a && read('A', [a, a2]), read('B', [b, b2]), thresholds, identical);
  assert.equal(order.join(''), b2 ? 'ABBA' : a ? 'AB' : 'B');
  return pair;
}

test('cross-checks both versions and preserves the first pair for display', async () => {
  const { baseline, current } = await compare(
    { drawMs: 142.1, updateMs: 100, resizeMs: 100, interactionMs: 100 },
    { drawMs: 223.1, updateMs: 125, resizeMs: 50, interactionMs: 100 },
    { drawMs: 220, updateMs: 150, resizeMs: 140, interactionMs: 125 },
    { drawMs: 218, updateMs: 120, resizeMs: 100, interactionMs: 100 },
  );
  assert.equal(baseline.median.drawMs, 142.1);
  assert.equal(current.median.drawMs, 223.1);
  assert.equal(baseline.retry.median.drawMs, 218);
  assert.equal(current.retry.median.drawMs, 220);
  assert.deepEqual(current.regressions, ['updateMs']);
  assert.deepEqual(current.unstable.sort(), ['drawMs', 'interactionMs', 'resizeMs']);
});

test('missing baselines, diagnostics and equality at either threshold do not trigger retries', async () => {
  await compare(undefined, { drawMs: 50 });
  await compare({ error: 'timeout' }, { drawMs: 50 });
  await compare({ drawMs: 10, resizeMs: 100, updateMs: 0, dataMs: 1, drawCount: 1 },
    { drawMs: 15, resizeMs: 115, updateMs: 50, dataMs: 99, drawCount: 9 });
});

test('rechecks improvements and never confirms a failed retry', async () => {
  const a = { firstDrawMs: 100 };
  const b = { firstDrawMs: 50 };
  const improved = await compare(a, b, b, a);
  assert.deepEqual(improved.current.unstable, []);
  for (const [b2, a2] of [[a, { error: 'timeout' }], [{ error: 'timeout' }, b]]) {
    const { current } = await compare(b, a, b2, a2);
    assert.match(current.error, /timeout/);
    assert.deepEqual(current.regressions, []);
  }
});

test('medians are calculated independently for every measured phase', () => {
  const samples = [
    { firstDrawMs: 80, drawMs: 10 },
    { firstDrawMs: 65, drawMs: 40 },
    { firstDrawMs: 200, drawMs: 15 },
  ];
  assert.deepEqual(summarize(samples), { firstDrawMs: 80, drawMs: 15 });
  assert.deepEqual(summarize(samples.slice(1)), { firstDrawMs: 132.5, drawMs: 27.5 });
});

test('warn on one extra draw and surface existing multiple draws independently of timing gates', () => {
  const result = drawCount => ({ median: { drawCount } });
  const baseline = { scenarios: { zoom: result(1), resize: result(3) } };
  const current = { scenarios: { zoom: result(2), resize: result(3), first: result(1), failed: { error: 'timeout' } } };
  assert.deepEqual(drawWarnings(baseline, current), [
    { id: 'zoom', before: 1, count: 2, change: 'increased' },
    { id: 'resize', before: 3, count: 3, change: 'multiple draws' },
  ]);
  assert.equal(drawWarnings(undefined, current)[0].change, 'multiple draws');
});

test('each operation has its own count and unsupported zoom has no measurement', () => {
  const median = {
    firstDrawMs: 20, firstDrawCount: 3, updateMs: 19, updateDrawCount: 2, resizeMs: 35, resizeDrawCount: 3,
  };
  const current = { scenarios: { pie: { median }, failed: { error: 'timeout' } } };
  const baseline = { scenarios: { pie: { median: { ...median, updateDrawCount: 1 } } } };
  const warnings = drawWarnings(baseline, current);
  assert.deepEqual(warnings.filter(w => w.change === 'increased'), [
    { id: 'pie · updateDrawCount', before: 1, count: 2, change: 'increased' },
  ]);
  const table = operationTable(current);
  assert.ok(table.includes('| pie | 20.0 / 3 | 19.0 / 2 | 35.0 / 3 | — |'));
  assert.ok(table.includes('| failed | Failed |'));
});

test('identical assets keep both rounds but attribute significant gains and losses to noise', async () => {
  const a = { drawMs: 100, resizeMs: 100, updateMs: 100 };
  const b = { drawMs: 160, resizeMs: 60, updateMs: 102 };
  const { current } = await compare(a, b, b, a, true);
  assert.deepEqual(current.regressions, []);
  assert.deepEqual(current.unstable, ['drawMs', 'resizeMs']);
  assert.deepEqual(current.retry.median, b);
});

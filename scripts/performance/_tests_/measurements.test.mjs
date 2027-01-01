import assert from 'node:assert/strict';
import { test } from 'node:test';
import { drawWarnings, operationTable, regressions, summarize } from '../measurements.mjs';

const thresholds = { ratio: 0.15, milliseconds: 5 };

test('only the same metric exceeding both limits twice confirms a regression', () => {
  const baseline = { firstDrawMs: 149.3, drawMs: 22.8, interactionMs: 55.2 };
  const initial = { firstDrawMs: 126.1, drawMs: 24.6, interactionMs: 77.2 };
  const repeat = { firstDrawMs: 114.9, drawMs: 35.1, interactionMs: 52 };
  assert.deepEqual(regressions(baseline, initial, thresholds), ['interactionMs']);
  assert.deepEqual(regressions(baseline, repeat, thresholds, initial), []);
  assert.deepEqual(regressions(baseline, { ...repeat, interactionMs: 80 }, thresholds, initial), ['interactionMs']);
});

test('missing baselines, secondary metrics, and equality at either limit do not regress', () => {
  assert.deepEqual(regressions({ updateMs: 10 }, { updateMs: 20 }, thresholds), ['updateMs']);
  assert.deepEqual(regressions({ resizeMs: 10 }, { resizeMs: 20 }, thresholds), ['resizeMs']);
  assert.deepEqual(regressions(undefined, { drawMs: 100 }, thresholds), []);
  assert.deepEqual(regressions({ drawMs: 10 }, { drawMs: 15 }, thresholds), []);
  assert.deepEqual(regressions({ drawMs: 100 }, { drawMs: 115 }, thresholds), []);
  assert.deepEqual(regressions({ dataMs: 10 }, { dataMs: 100 }, thresholds), []);
  assert.deepEqual(regressions({ drawMs: 10 }, { drawMs: 16 }, thresholds, { drawMs: 16 }), ['drawMs']);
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
  assert.deepEqual(regressions({ drawCount: 1 }, { drawCount: 9 }, thresholds), []);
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

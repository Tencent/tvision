import assert from 'node:assert/strict';
import { readdir } from 'node:fs/promises';
import { test } from 'node:test';
import { createServer } from 'vite';
import { prepareUpdate } from '../operations.mjs';
import { workloads, denseMap, trend, spike } from '../workloads.mjs';

test('every chart directory has both regular and stress scenarios', async () => {
  // Use the same TypeScript demo imports as the browser bundle.
  const server = await createServer({
    configFile: false, server: { middlewareMode: true, watch: null, ws: false },
    optimizeDeps: { noDiscovery: true },
  });
  try {
    const { representative, stress, manualStress } = await server.ssrLoadModule('/scripts/performance/scenarios.mjs');
    const zoom = Object.values(representative).filter(s => s.interact);
    assert.deepEqual(zoom.map(s => s.type).sort(), ['bar', 'heatMap', 'line', 'map', 'topo']);
    assert.ok(zoom.every(s => s.verifyInteraction));
    for (const scenario of Object.values(representative)) {
      if (scenario.graph) continue;
      let current = scenario.options();
      const update = prepareUpdate(scenario, {
        getOption: () => current,
        setOption: next => { current = next; },
        dataContainer: { getPipelines: () => [{ valueArray: current.series[0].data }] },
      });
      assert.throws(update.verify, /未按预期更新/, scenario.type);
      update.apply();
      assert.equal(current.animation, false);
      update.verify();
    }
    const dirs = await readdir('packages/tvision-charts/src/widget', { withFileTypes: true });
    const types = dirs.filter(d => d.isDirectory()).map(d => d.name.replace(/^chart/, '').toLowerCase());
    const ids = new Set();
    for (const suite of [representative, stress]) {
      const covered = new Set();
      for (const [id, scenario] of Object.entries(suite)) {
        assert.ok(!ids.has(id), 'duplicate scenario ' + id);
        ids.add(id);
        covered.add(scenario.type.toLowerCase());
        const options = scenario.options(0, 0);
        if (!scenario.graph) assert.ok(options.series.some(s => s.type === scenario.type), id);
        if (suite === stress) {
          assert.ok(scenario.load > 0 && scenario.load <= 100_000, id);
          if (scenario.type === 'line') {
            assert.equal(options.series.reduce((n, s) => n + s.data.length, 0), scenario.load, id);
          }
        }
      }
      assert.deepEqual([...covered].sort(), types.sort());
    }
    for (const mode of ['sampled', 'unsampled']) {
      const id = 'line-1000000-' + mode;
      assert.ok(!ids.has(id));
      assert.equal(manualStress[id].load, 1_000_000);
    }
    assert.equal(Object.keys(stress).length, 29);
    assert.equal(stress['line-100000-sampled'].options().series[0].sampling, true);
    assert.equal(stress['line-100000-sampled'].load, 100_000);
    for (const [suite, points] of [[stress, 50_000], [manualStress, 100_000]]) {
      const prefix = 'line-' + points + '-';
      for (const action of ['unsampled', 'update', 'resize']) {
        const id = prefix + action;
        const scenario = suite[id];
        assert.equal(ids.has(id), suite === stress);
        assert.equal(scenario.load, points);
        const series = scenario.options().series[0];
        assert.equal(series.sampling, false);
        assert.equal(series.data.length, points);
        assert.equal(series.data[100], (100 * 37 % 257) + 30 * Math.sin(2));
        if (action === 'unsampled') assert.ok(scenario.interact && scenario.verifyInteraction);
        if (action === 'resize') assert.deepEqual(scenario.widths, [480, 960]);
        if (action === 'update') {
          const after = scenario.replacement().series[0].data;
          assert.equal(after.length, points);
          assert.ok(after.every((v, i) => v === series.data[i] + 100));
        }
      }
    }
    const resize = stress['line-trend-100000-resize'];
    assert.equal(resize.load, 100_000);
    assert.deepEqual(resize.widths, [480, 960]);
    const data = scenario => scenario.options().series[0].data;
    assert.deepEqual(data(resize), data(stress['line-trend-100000-sampled']));
    assert.deepEqual(data(resize), data(stress['line-trend-100000-unsampled']));
    const spikes = stress['line-spike-100000-update'];
    assert.deepEqual(spikes.replacement().series[0].data, Array.from({ length: 100_000 }, (_, i) => spike(i + 137)));
  } finally {
    await server.close();
  }
});

test('stress fixtures preserve the advertised workloads between iterations', () => {
  const options = id => workloads[id].options();
  for (const id of ['bar-10x1000', 'hbar-1000x10', 'line-50x1000', 'line-10x10000', 'scatter-50000', 'heatmap-200x200']) {
    assert.equal(options(id).series.reduce((n, s) => n + s.data.length, 0), workloads[id].load);
  }
  const { data, links } = options('sankey-500').series[0];
  const nodes = new Set(data.map(node => node.name));
  assert.equal(nodes.size, 500);
  assert.equal(links.length, 800);
  assert.ok(links.every(link => nodes.has(link.source) && nodes.has(link.target)));
  const regions = denseMap.options().series[0].data.map(d => d.name);
  denseMap.register({ registerMap(_, geo) {
    assert.deepEqual(geo.features.map(f => f.properties.name), regions);
    assert.equal(geo.features.reduce((n, f) => n + f.geometry.coordinates[0].length - 1, 0), denseMap.load);
  } });
  for (const scenario of Object.values(workloads).filter(s => s.updates)) {
    assert.notDeepEqual(scenario.options(0, 0), scenario.options(0, 1));
    const first = scenario.options(0, 0);
    first.series[0].data.length = 0;
    assert.ok(scenario.options(0, 0).series[0].data.length);
  }
});

test('business workloads use deterministic, distinct series with isolated peaks', () => {
  for (const [id, signal] of [['line-trend-50x1000', trend], ['line-spike-10x10000', spike]]) {
    const { series } = workloads[id].options();
    assert.notDeepEqual(series[0].data, series[1].data);
    assert.deepEqual(series[1].data, series[1].data.map((_, i) => signal(i, 1)));
  }
  assert.equal(spike(0), trend(0));
  assert.ok(spike(500) - trend(500) > 89);
  assert.equal(spike(510), trend(510));
});

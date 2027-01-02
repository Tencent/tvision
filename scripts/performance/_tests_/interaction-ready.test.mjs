import assert from 'node:assert/strict';
import { test } from 'node:test';
import { coordinateZoomReady } from '../interaction-ready.mjs';

function fixture() {
  const matrix = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
  const pipeline = {
    getXAxisIndex: () => 0,
    getYAxisIndex: () => 0,
    getMatrix: () => structuredClone(matrix),
  };
  return {
    eventHandler: { batchEventMap: {} },
    dataContainer: { getPipelines: () => [pipeline] },
    getCoordinateInfo: () => ({ transformMatrix: structuredClone(matrix) }),
  };
}

test('axis and transform event batches must finish before zoom completes', () => {
  const chart = fixture();
  chart.eventHandler.batchEventMap.xAxisChange = [undefined];
  assert.equal(coordinateZoomReady(chart), false);
  chart.eventHandler.batchEventMap = { coordinateChange: [undefined] };
  assert.equal(coordinateZoomReady(chart), false);
  chart.eventHandler.batchEventMap = {};
  assert.equal(coordinateZoomReady(chart), true);
});

test('a colored intermediate frame with an old matrix does not complete zoom', () => {
  const chart = fixture();
  chart.getCoordinateInfo = () => ({ transformMatrix: [[2, 0, 0], [0, 1, 0], [0, 0, 1]] });
  assert.equal(coordinateZoomReady(chart), false);
  const correct = fixture().dataContainer.getPipelines()[0];
  const stale = { ...correct, getMatrix: () => [[2, 0, 0], [0, 1, 0], [0, 0, 1]] };
  chart.getCoordinateInfo = fixture().getCoordinateInfo;
  chart.dataContainer.getPipelines = () => [correct, stale];
  assert.equal(coordinateZoomReady(chart), false);
  chart.dataContainer.getPipelines = () => [correct];
  assert.equal(coordinateZoomReady(chart), true);
});

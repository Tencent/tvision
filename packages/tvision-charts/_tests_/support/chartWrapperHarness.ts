import { vi } from 'vitest';
import type Chart from '@tvision-charts/src/chart';
import type { ChartOption } from '@tvision-charts/src/export/options';
import ChartLine from '@tvision-charts/src/widget/chartLine/chartLine';
import { createCanvasContext, mockChartTextHeight } from '@tvision-charts/_tests_/support/chartHarness';

export function createLineOptions(data = [1, 2]) {
  return {
    animation: false,
    xAxis: { type: 'category', data: ['A', 'B'] },
    yAxis: { type: 'value' },
    series: [{ type: 'line', data, smooth: false, sampling: false, connectNulls: false, fullNulls: false }],
  } satisfies ChartOption;
}

export function getLineValues(chart: Chart) {
  const line = chart.dataContainer.getPipelines().find(
    (pipeline): pipeline is ChartLine => pipeline instanceof ChartLine,
  );
  if (!line) throw new Error('真实 Chart 没有创建折线系列');
  return line.getValueArray();
}

// 只替换 Canvas 和浏览器尺寸，保留真实 Chart、OptionManager 和系列管线。
export function createChartWrapperHarness() {
  vi.useFakeTimers();
  const context = createCanvasContext();
  const mocks = [
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation((kind) => (
      kind === '2d' ? context as unknown as CanvasRenderingContext2D : null
    )),
    vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(640),
    vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockReturnValue(400),
    mockChartTextHeight(),
  ];
  const container = document.createElement('div');
  document.body.appendChild(container);
  return {
    container,
    dispose() {
      container.remove();
      vi.clearAllTimers();
      vi.useRealTimers();
      mocks.reverse().forEach(mock => mock.mockRestore());
    },
  };
}

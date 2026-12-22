// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import Chart from '@tvision-charts/src/chart';
import { SankeyLink } from '@tvision-charts/src/widget/chartSankey/SankeyLink';

describe('桑基图数据更新', () => {
  let container: HTMLDivElement;
  let chart: Chart | undefined;

  beforeEach(() => {
    const context = {
      beginPath: vi.fn(),
      bezierCurveTo: vi.fn(),
      clearRect: vi.fn(),
      closePath: vi.fn(),
      fill: vi.fn(),
      fillRect: vi.fn(),
      fillText: vi.fn(),
      lineTo: vi.fn(),
      measureText: vi.fn(() => ({ width: 10 })),
      moveTo: vi.fn(),
      rect: vi.fn(),
      restore: vi.fn(),
      save: vi.fn(),
      scale: vi.fn(),
      setTransform: vi.fn(),
      stroke: vi.fn(),
    };
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation((type) => (
      type === '2d' ? context as unknown as CanvasRenderingContext2D : null
    ));
    container = document.createElement('div');
  });

  afterEach(() => {
    chart?.destroy();
    chart = undefined;
    container.remove();
    vi.restoreAllMocks();
  });

  it('使用新的链路数据重新绘制，同时支持重复更新和切换主题', () => {
    Object.defineProperties(container, {
      clientWidth: { value: 800 },
      clientHeight: { value: 500 },
    });
    document.body.appendChild(container);
    const instance = new Chart('sankey', container);
    chart = instance;
    const option = (value: number) => ({
      series: [{
        type: 'sankey',
        data: [{ name: 'A' }, { name: 'B' }],
        links: [{ source: 'A', target: 'B', value }],
      }],
    });
    const linkValue = () => (instance.dataContainer.getPipelines().find(
      (pipeline) => pipeline instanceof SankeyLink,
    ) as SankeyLink).getValue();

    instance.setOption(option(10) as any, 'tvision');
    expect(linkValue()).toBe(10);
    instance.setOption(option(20) as any, 'tvision');
    expect(linkValue()).toBe(20);
    instance.setOption(option(20) as any, 'tvision.dark');
    expect(linkValue()).toBe(20);
    instance.setOption(option(5) as any, 'tvision');
    expect(linkValue()).toBe(5);
  });
});

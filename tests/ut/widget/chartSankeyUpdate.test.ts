jest.mock('d3-hierarchy', () => ({}));

import 'jest-canvas-mock';
import Chart from '../../../packages/tvision-charts/src/chart';
import { SankeyLink } from '../../../packages/tvision-charts/src/widget/chartSankey/SankeyLink';

describe('桑基图数据更新', () => {
  it('使用新的链路数据重新绘制，同时支持重复更新和切换主题', () => {
    const container = document.createElement('div');
    Object.defineProperties(container, {
      clientWidth: { value: 800 },
      clientHeight: { value: 500 },
    });
    document.body.appendChild(container);
    const chart = new Chart('sankey', container);
    const option = (value: number) => ({
      series: [{
        type: 'sankey',
        data: [{ name: 'A' }, { name: 'B' }],
        links: [{ source: 'A', target: 'B', value }],
      }],
    });
    const linkValue = () => (chart.dataContainer.getPipelines().find(
      (pipeline) => pipeline instanceof SankeyLink,
    ) as SankeyLink).getValue();

    chart.setOption(option(10) as any, 'tvision');
    expect(linkValue()).toBe(10);
    chart.setOption(option(20) as any, 'tvision');
    expect(linkValue()).toBe(20);
    chart.setOption(option(20) as any, 'tvision.dark');
    expect(linkValue()).toBe(20);
    chart.setOption(option(5) as any, 'tvision');
    expect(linkValue()).toBe(5);
    chart.destroy();
    container.remove();
  });
});

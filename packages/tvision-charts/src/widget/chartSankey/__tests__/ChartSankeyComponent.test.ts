// @vitest-environment jsdom
import { afterEach, describe, expect, it, test, vi, beforeEach } from 'vitest';
import type { SankeySeriesOption } from '../../../export/series/sankey';
import { hex2Rgba } from '../../../utils/commonUtil';
import { SankeyNode } from '../SankeyNode';
import SankeyLayout from '../SankeyLayout';
import TooltipHandler from '../TooltipHandler';
import { SankeyLink } from '../SankeyLink';
import { createChartHarness } from '../../../../tests/support/chartHarness';

describe('桑基图数据更新', () => {
  let harness: ReturnType<typeof createChartHarness> | undefined;

  afterEach(() => {
    harness?.dispose();
    harness = undefined;
  });

  it('使用新的链路数据重新绘制，同时支持重复更新和切换主题', () => {
    harness = createChartHarness('sankey');
    const { chart: instance } = harness;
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

describe('桑基图布局、绘制和悬停', () => {
  let harness: ReturnType<typeof createChartHarness> | undefined;
  afterEach(() => {
    harness?.dispose();
    harness = undefined;
    vi.restoreAllMocks();
  });

  const series: SankeySeriesOption = {
    type: 'sankey',
    data: ['输入', '分流', '输出甲', '输出乙'].map(name => ({ name })),
    links: [
      { source: '输入', target: '分流', value: 10 },
      { source: '分流', target: '输出甲', value: 7 },
      { source: '分流', target: '输出乙', value: 3 },
    ],
  };

  function renderGraph(option = series) {
    harness = createChartHarness('sankey');
    const { chart, context, container } = harness;
    chart.setOption({ animation: false, series: [option] }, 'tvision');
    chart.eventHandler.batchRun();
    const pipelines = chart.dataContainer.getPipelines();
    const nodes = pipelines.filter((item): item is SankeyNode => item instanceof SankeyNode);
    const links = pipelines.filter((item): item is SankeyLink => item instanceof SankeyLink);
    expect(nodes).toHaveLength(option.data.length);
    expect(links).toHaveLength(option.links.length);
    return { chart, context, container, nodes, links };
  }

  function createLayout(chart: ReturnType<typeof renderGraph>['chart']) {
    const layout = new SankeyLayout({ optionManager: chart.optionManager });
    layout.setNodeWidth(14);
    layout.setNodeGap(8);
    layout.setPadding({ left: 20, right: 30, top: 12, bottom: 18 });
    return layout;
  }

  test('普通渲染入口完成桑基布局，并在更新数据后重新绘制流带', () => {
    const { chart, context, nodes, links } = renderGraph();
    chart.draw();
    expect(nodes[0].getNodeRect().height).toBeGreaterThan(0);
    expect(nodes[1].location.x).toBeGreaterThan(nodes[0].location.x);
    const originalWidth = links[1].getLayout('dy');
    expect(originalWidth).toBeGreaterThan(links[2].getLayout('dy'));

    const next = { ...series, links: [series.links[0], { ...series.links[1], value: 2 }, { ...series.links[2], value: 8 }] };
    context.bezierCurveTo.mockClear();
    chart.setOption({ animation: false, series: [next] }, 'tvision');
    chart.eventHandler.batchRun();
    chart.draw();
    const updated = chart.dataContainer.getPipelines().filter((item): item is SankeyLink => item instanceof SankeyLink);
    expect(updated[1].getLayout('dy')).toBeLessThan(originalWidth);
    expect(updated[2].getLayout('dy')).toBeGreaterThan(updated[1].getLayout('dy'));
    expect(context.bezierCurveTo.mock.calls.length).toBeGreaterThanOrEqual(6);
  });

  describe('[sankey-initial-link-opacity] 新建链路默认透明度为未悬停状态', () => {
    let verifyDefect: () => void;

    beforeEach(() => {
      const { links } = renderGraph();
      const observed = links[0].getOpacity();
      verifyDefect = () => {
        expect(observed).toBe(0.15);
      };
    });

    test('场景准备与正常行为', () => {
      expect(verifyDefect).toThrowError(expect.objectContaining({ name: 'AssertionError' }));
    });

    test.fails('目标缺陷断言', () => {
      verifyDefect();
    });
  });

  test('分流与汇流布局保持流量比例、节点间隙和端点锚定，调整尺寸后重新布局', () => {
    const option = {
      ...series,
      data: [...series.data, { name: '汇流' }],
      links: [...series.links, { source: '输出甲', target: '汇流', value: 7 }, { source: '输出乙', target: '汇流', value: 3 }],
    };
    const { chart, nodes, links } = renderGraph(option);
    const layout = createLayout(chart);
    layout.setNodes(nodes);
    layout.setEdges(links);
    layout.setSize({ width: 500, height: 240 });

    const [source, split, first, second, sink] = nodes;
    expect(nodes.map(node => node.value)).toEqual([10, 10, 7, 3, 10]);
    expect(source.location.x).toBe(20);
    expect(source.location.x).toBeLessThan(split.location.x);
    expect(split.location.x).toBeLessThan(first.location.x);
    expect(first.location.x).toEqual(second.location.x);
    expect(sink.location.x + sink.size.width).toBeCloseTo(470);
    const [upper, lower] = [first, second].sort((a, b) => a.location.y - b.location.y);
    expect(lower.location.y - upper.location.y - upper.size.height).toBeGreaterThanOrEqual(8 - 1e-8);
    expect(nodes.every(node => node.location.y >= 12 - 1e-8 && node.location.y + node.size.height <= 222 + 1e-8)).toBe(true);

    expect(links[1].getLayout('dy') / links[2].getLayout('dy')).toBeCloseTo(7 / 3);
    expect(split.getOutEdges().map(edge => edge.getLayout('sy'))).toEqual([0, split.getOutEdges()[0].getLayout('dy')]);
    expect(sink.getInEdges().map(edge => edge.getLayout('ty'))).toEqual([0, sink.getInEdges()[0].getLayout('dy')]);
    expect(links[0].calculatePoints().points[0].x).toBeCloseTo(source.location.x + source.size.width);
    expect(links[0].calculatePoints().points[1].x).toBeCloseTo(split.location.x);

    layout.setSize({ width: 720, height: 300 });
    expect(sink.location.x + sink.size.width).toBeCloseTo(690);
    layout.clear();
    layout.setSize({ width: 900, height: 400 });
    expect(sink.location.x + sink.size.width).toBeCloseTo(690);
  });

  test('自定义节点层级优先，左对齐保留短链层级，justify 将终点右移', () => {
    const splitNode = { name: '分流', depth: 3 };
    const { chart, nodes, links } = renderGraph({
      ...series,
      data: [{ name: '输入' }, splitNode, { name: '输出甲' }, { name: '输出乙' }, { name: '旁路' }],
      links: [...series.links, { source: '输入', target: '旁路', value: 1 }],
    });
    const layout = createLayout(chart);
    layout.computeNodeBreadths(nodes, links, 14, 420, 210, 'left');
    const [, split, first, second, bypass] = nodes;
    expect(split.depth).toBe(3);
    expect(bypass.location.x).toBeLessThan(first.location.x);
    layout.computeNodeBreadths(nodes, links, 14, 420, 210, 'justify');
    expect(split.depth).toBe(3);
    expect([first, second, bypass].map(node => node.location.x)).toEqual([406, 406, 406]);
  });

  test('零权重边不占带宽，有正流量的相邻节点仍能正常排列', () => {
    const { chart, nodes, links } = renderGraph({
      ...series,
      data: [...series.data, { name: '零流量输入' }],
      links: [
        { source: '输入', target: '分流', value: 10 },
        { source: '分流', target: '输出甲', value: 10 },
        { source: '零流量输入', target: '输出乙', value: 0 },
      ],
    });
    createLayout(chart).layoutSankey(nodes, links, 480, 240);
    expect(links.map(link => link.getLayout('dy'))).toEqual([202, 202, 0]);
    expect(nodes.every(node => Object.values(node.getNodeRect()).every(Number.isFinite))).toBe(true);
    expect(nodes.slice(3).map(node => node.getNodeRect().height)).toEqual([0, 0]);
  });

  test('检测有环输入并提供诊断', () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    const { chart, nodes, links } = renderGraph({
      ...series,
      data: [{ name: '甲' }, { name: '乙' }],
      links: [{ source: '甲', target: '乙', value: 1 }, { source: '乙', target: '甲', value: 1 }],
    });
    error.mockClear();
    createLayout(chart).computeNodeBreadths(nodes, links, 14, 420, 200);
    expect(error).toHaveBeenCalledExactlyOnceWith(expect.stringContaining('cycle'), [1, 1]);
  });

  test('右对齐把无入边的节点放到最右层，同时保留显式层级', () => {
    const fixed = { name: '固定', depth: 3 };
    const { chart, nodes, links } = renderGraph({ ...series, data: [fixed, { name: '自动' }], links: [] });
    const layout = createLayout(chart);
    layout.computeNodeBreadths(nodes, links, 14, 420, 200, 'right');
    expect(nodes.map(node => [node.depth, node.location.x])).toEqual([[3, 406], [3, 406]]);
  });

  describe('[sankey-right-alignment-endpoint] 右对齐沿入边回溯源节点', () => {
    let verifyDefect: () => void;
    let verifyNormal: () => void;

    beforeEach(() => {
      const { chart, nodes, links } = renderGraph();
      const layout = createLayout(chart);
      let failure: unknown;
      try {
        layout.computeNodeBreadths(nodes, links, 14, 420, 200, 'right');
      } catch (error) {
        failure = error;
      }
      verifyNormal = () => {
        expect(failure).toBeInstanceOf(TypeError);
        expect(failure).toHaveProperty(
          'message',
          "Cannot read properties of undefined (reading 'setSkNodeHeight')",
        );
      };
      verifyDefect = () => {
        expect(failure).toBeUndefined();
        expect(nodes.map((node) => node.location.x)).toEqual([0, 203, 406, 406]);
      };
    });

    test('场景准备与正常行为', () => {
      verifyNormal();
    });

    test.fails('目标缺陷断言', () => {
      verifyDefect();
    });
  });

  describe('[sankey-zero-flow-geometry] 所有流量为零时仍生成有限坐标', () => {
    let verifyDefect: () => void;

    beforeEach(() => {
      const { chart, nodes, links } = renderGraph({
        ...series,
        links: series.links.map((link) => ({ ...link, value: 0 })),
      });
      createLayout(chart).layoutSankey(nodes, links, 480, 240);
      const observed = nodes.every((node) => Object.values(node.getNodeRect()).every(Number.isFinite));
      verifyDefect = () => {
        expect(observed).toBe(true);
        expect(links.map((link) => link.getLayout('dy'))).toEqual([0, 0, 0]);
      };
    });

    test('场景准备与正常行为', () => {
      expect(verifyDefect).toThrowError(expect.objectContaining({ name: 'AssertionError' }));
    });

    test.fails('目标缺陷断言', () => {
      verifyDefect();
    });
  });

  describe('[sankey-unlinked-nodes-geometry] 无链路的节点拥有可绘制的横坐标', () => {
    let verifyDefect: () => void;

    beforeEach(() => {
      const { chart, nodes, links } = renderGraph({
        ...series,
        data: [{ name: '节点甲' }, { name: '节点乙' }],
        links: [],
      });
      nodes.forEach((node) => node.setValue(1));
      createLayout(chart).layoutSankey(nodes, links, 480, 240);
      const observed = nodes.every((node) => Number.isFinite(node.location.x) && node.location.x >= 20);
      verifyDefect = () => {
        expect(observed).toBe(true);
      };
    });

    test('场景准备与正常行为', () => {
      expect(verifyDefect).toThrowError(expect.objectContaining({ name: 'AssertionError' }));
    });

    test.fails('目标缺陷断言', () => {
      verifyDefect();
    });
  });

  test.todo('[sankey-missing-link-endpoint] 忽略无效链路时保留其他有效链路');

  test('链路绘制闭合的贝塞尔带，节点标签按源端和终点分居两侧', () => {
    const { chart, context, nodes, links } = renderGraph();
    createLayout(chart).layoutSankey(nodes, links, 500, 240);
    const [source, , sink] = nodes;
    const [link] = links;
    link.setIsHover(undefined);
    const drawContext = Object.assign(context, { fillStyle: '' });
    const colors: string[] = [];
    context.fill.mockImplementation(() => { colors.push(drawContext.fillStyle); });
    context.bezierCurveTo.mockClear();
    context.lineTo.mockClear();

    const { points } = link.calculatePoints();
    link.draw(context);
    expect(context.bezierCurveTo.mock.calls.map(call => call.slice(4))).toEqual([
      [points[1].x, points[1].y], [points[3].x, points[3].y],
    ]);
    expect(context.lineTo).toHaveBeenLastCalledWith(points[0].x, points[0].y);
    expect(link.getRect()).toMatchObject({ x: points[0].x, width: points[1].x - points[0].x });
    expect(colors).toEqual([hex2Rgba(source.getColor(), 0.15)]);

    source.setNeedRecalculate(true);
    sink.setNeedRecalculate(true);
    source.draw(context);
    sink.draw(context);
    const a = source.getNodeRect();
    const b = sink.getNodeRect();
    expect(source.getLabelTextRender().getAlignPos()).toEqual({ x: a.x + a.width + 4, y: a.y + a.height / 2 });
    expect(sink.getLabelTextRender().getAlignPos()).toEqual({ x: b.x - b.width + 4, y: b.y + b.height / 2 });
  });

  test('链路尚未布局时没有路径，重置布局替换旧偏移', () => {
    const { context } = renderGraph();
    const link = new SankeyLink({ id: 0, source: '输入', target: '输出', value: 1, eventHandler: null });
    context.bezierCurveTo.mockClear();
    expect(link.calculatePoints()).toEqual({ points: [], ctrlPoints1: [], ctrlPoints2: [] });
    expect(link.getRect()).toBeNull();
    link.drawSankeyLinkPath(context);
    expect(context.bezierCurveTo).not.toHaveBeenCalled();
    link.setLayout({ sy: 6, ty: 4 });
    link.setLayout({ dy: 7 });
    expect(link.getLayout(undefined)).toEqual({ sy: 6, ty: 4, dy: 7 });
    link.setLayout({ sy: 1, ty: 2, dy: 3 }, false);
    expect(link.getLayout(undefined)).toEqual({ sy: 1, ty: 2, dy: 3 });
  });

  test('移动节点通知相邻链路重绘，链路端点随节点位置平移', () => {
    const { chart, nodes, links } = renderGraph();
    const [source] = nodes;
    const [first, unrelated] = links;
    const position = source.location;
    const oldStart = first.calculatePoints().points[0];
    const notify = vi.spyOn(chart.eventHandler, 'dispatchPropertyChangeEvent');
    source.setLocation({ x: position.x + 12, y: position.y + 6 });

    expect(first.calculatePoints().points[0]).toEqual({ x: oldStart.x + 12, y: oldStart.y + 6 });
    expect(notify).toHaveBeenCalledWith(expect.objectContaining({ source, type: 'location' }));
    expect(notify).toHaveBeenCalledWith(expect.objectContaining({ source: first, type: 'color' }));
    expect(notify).not.toHaveBeenCalledWith(expect.objectContaining({ source: unrelated }));
  });

  describe('[sankey-hover-cursor-last-item] 鼠标样式由命中的节点决定', () => {
    let verifyDefect: () => void;

    beforeEach(() => {
      const { chart, context, container, nodes, links } = renderGraph();
      createLayout(chart).layoutSankey(nodes, links, 500, 240);
      const [source] = nodes;
      source.setData({ selectable: false });
      Object.assign(context, { isPointInPath: vi.fn(() => false) });
      const { x, y, width, height } = source.getNodeRect();
      new TooltipHandler().showTooltip([...nodes, ...links], {
        point: { x: x + width / 2, y: y + height / 2 },
        network: { scrollView: { getPositionFromCanvas: (point) => point } },
        parentDom: container,
      });
      const observed = container.style.cursor;
      verifyDefect = () => {
        expect(observed).toBe('default');
      };
    });

    test('场景准备与正常行为', () => {
      expect(verifyDefect).toThrowError(expect.objectContaining({ name: 'AssertionError' }));
    });

    test.fails('目标缺陷断言', () => {
      verifyDefect();
    });
  });

  test('悬停节点或链路时高亮邻居，空白和隐藏提示会恢复初始状态', () => {
    const { chart, context, container, nodes, links } = renderGraph();
    createLayout(chart).layoutSankey(nodes, links, 500, 240);
    const [source, split, other] = nodes;
    const [first, second] = links;
    const pipelines = [...nodes, ...links];
    const handler = new TooltipHandler();
    expect(handler.concert(pipelines)).toBe(true);
    expect(handler.concert([])).toBe(false);
    const rect = source.getNodeRect();
    const probe = vi.fn(() => false);
    Object.assign(context, { isPointInPath: probe });
    const network = { scrollView: { getPositionFromCanvas: vi.fn(point => point) } };
    const handleTooltip = vi.fn();
    const hover = (point: { x: number; y: number }) => handler.showTooltip(pipelines, {
      point, network, parentDom: container, handleTooltip,
    });
    hover({ x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 });
    expect(first.getIsHover()).toBe(true);
    expect(second.getIsHover()).toBe(false);
    expect(source.opacity).toBe(1);
    expect(other.opacity).toBe(0.2);
    expect(container.style.cursor).toBe('pointer');

    probe.mockReset().mockReturnValueOnce(true).mockReturnValue(false);
    const linkPoint = { x: rect.x + rect.width + 20, y: rect.y + 20 };
    hover(linkPoint);
    expect(network.scrollView.getPositionFromCanvas).toHaveBeenLastCalledWith(linkPoint);
    expect(probe).toHaveBeenCalledWith(linkPoint.x, linkPoint.y);
    expect(handleTooltip).toHaveBeenLastCalledWith(linkPoint, []);
    expect([source.opacity, split.opacity, other.opacity]).toEqual([1, 1, 0.2]);
    expect([first.getOpacity(), second.getOpacity()]).toEqual([0.25, 0.05]);

    pipelines.forEach(pipeline => pipeline.setData({ selectable: false }));
    hover({ x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 });
    expect(container.style.cursor).toBe('default');

    hover({ x: -1, y: -1 });
    expect(container.style.cursor).toBe('move');
    expect(nodes.map(node => node.opacity)).toEqual([1, 1, 1, 1]);
    expect(links.map(link => link.getOpacity())).toEqual([0.15, 0.15, 0.15]);
    handler.hideTooltip(pipelines);
    expect(links.every(link => link.getIsHover() === undefined)).toBe(true);
  });
});

// @vitest-environment jsdom
import { afterEach, describe, expect, test, vi, beforeEach } from 'vitest';
/**
 * 拓扑图分组折叠/展开 的 bundleLink 迁移与恢复逻辑回归测试。
 * 用真实 TopoNode/TopoGroup 原型 + Object.create 跳过重构造函数，调用
 * NetworkManager.handleGroupCollapseChange，验证：
 *   1. 折叠：链路端点迁移到 groupNode、bundleLinks 从子节点迁到 groupNode、组内链路隐藏
 *   2. 展开：端点与 bundleLinks 完全恢复，无残留
 *   3. 跨分组场景：只展开一个分组时，另一端不提前恢复、对应分组 bundleLinks 不残留
 *   4. 重复折叠-展开循环稳定性
 *
 * 评审建议补单测：chartTopo 此前覆盖率 0%，新增的 bundleLink 迁移/恢复逻辑需要
 * 自动化保障以防回归。本测试聚焦核心数据正确性（端点/bundleLinks 状态），
 * 不依赖 canvas 渲染，可在 jsdom 下纯逻辑跑通。
 */
/* eslint-disable @typescript-eslint/no-explicit-any */
import NetworkManager from '../NetworkManager';
import TopoNode from '../TopoNode';
import TopoLink from '../TopoLink';
import TopoGroup from '../TopoGroup';
import ClickHandler from '../ClickHandler';
import UserEvent from '../../../event/userEvent';
import TaxiLink from '../TaxiLink';
import { NodeImage } from '../NodeImage';
import { DoubleCurveLine, TreeRelationLink } from '../BundleLink';
import TooltipHandler from '../TooltipHandler';
import { getInverseMatrix, pointMultiplyMatrix } from '../../../utils/matrixUtil';
import type { LinkDrawLabelParam, LinkOption } from '../../../export/topo';
import type { ITopoLink, ITopoNode } from '../../../export/api/topo';
import { createChartHarness, mockChartTextHeight } from '../../../../tests/support/chartHarness';

// 用真实原型创建节点实例（避免触发重构造函数；满足 instanceof TopoNode 检查）
function makeNode(id: string): any {
  const n: any = Object.create(TopoNode.prototype);
  n.id = id;
  n.data = { id };
  n.bundleLinks = {};
  n.setNeedRecalculate = () => undefined;
  // Pipeline.setVisible 等会调用此
  n.eventHandler = { dispatchPropertyChangeEvent: () => undefined };
  return n;
}

// 分组 = TopoNode + getChildren + setNeedRecalculate
function makeGroup(id: string, children: any[]): any {
  const g = makeNode(id);
  g.children = children; // handleGroupCollapseChange 守卫依赖此属性
  g.getChildren = () => children;
  return g;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function makeLink(id: string, from: any, to: any): any {
  const virtual: any = { from: null, to: null };
  const link: any = {
    data: { id },
    getId: () => id,
    getVirtualFromNode: () => virtual.from,
    setVirtualFromNode: (n: any) => {
      virtual.from = n;
    },
    getVirtualToNode: () => virtual.to,
    setVirtualToNode: (n: any) => {
      virtual.to = n;
    },
    update: vi.fn(),
    setNeedRecalculate: vi.fn(),
    setVisible: vi.fn(),
    isVisible: () => true,
  };
  // 用 getter/setter 拦截 fromNode/toNode 赋值
  let _from = from;
  let _to = to;
  Object.defineProperty(link, 'fromNode', {
    get: () => _from,
    set: (v) => {
      _from = v;
    },
  });
  Object.defineProperty(link, 'toNode', {
    get: () => _to,
    set: (v) => {
      _to = v;
    },
  });
  return link;
}

function buildManager(link: any): any {
  const nm: any = Object.create(NetworkManager.prototype);
  nm.getElementById = () => link;
  nm.extendParam = { dataContainer: { render: () => undefined } };
  return nm;
}

describe('chartTopo 分组折叠 bundleLink 迁移与恢复', () => {
  test('折叠：链路端点迁移到 groupNode、bundleLinks 从子节点迁到 groupNode', () => {
    const a3 = makeNode('a3');
    const a5 = makeNode('a5');
    const g1 = makeGroup('g1', [a3, a5]);
    const external = makeNode('ext');
    const link = makeLink('L1', external, a3);
    a3.settBundleLink('L1', 'fromNode'); // 入边 bundleLink 挂在 to 端节点

    buildManager(link).handleGroupCollapseChange(g1, true);

    expect(link.fromNode).toBe(external);
    expect(link.toNode).toBe(g1);
    expect(link.getVirtualFromNode()).toBeNull();
    expect(link.getVirtualToNode()).toBe(a3);
    expect(g1.getBundleLinks()).toEqual(['L1']);
    expect(a3.getBundleLinks()).toEqual([]);
  });

  test('折叠：组内链路隐藏、bundleLink 不迁移', () => {
    const a3 = makeNode('a3');
    const a6 = makeNode('a6');
    const g1 = makeGroup('g1', [a3, a6]);
    // 组内链路 a3 -> a6（两端都在分组内）
    const inner = makeLink('inner', a3, a6);
    a3.settBundleLink('inner', 'fromNode');
    a6.settBundleLink('inner', 'toNode');

    buildManager(inner).handleGroupCollapseChange(g1, true);

    expect(inner.fromNode).toBe(a3);
    expect(inner.toNode).toBe(a6);
    expect(inner.setVisible).toHaveBeenCalledWith(false);
    expect(a3.getBundleLinks()).toEqual(['inner']);
    expect(a6.getBundleLinks()).toEqual(['inner']);
  });

  test('展开：端点与 bundleLinks 完全恢复、无残留', () => {
    const a3 = makeNode('a3');
    const a5 = makeNode('a5');
    const g1 = makeGroup('g1', [a3, a5]);
    const external = makeNode('ext');
    const link = makeLink('L1', external, a3);
    a3.settBundleLink('L1', 'fromNode');

    const nm = buildManager(link);
    nm.handleGroupCollapseChange(g1, true);
    nm.handleGroupCollapseChange(g1, false);

    expect(link.fromNode).toBe(external);
    expect(link.toNode).toBe(a3);
    expect(link.getVirtualFromNode()).toBeNull();
    expect(link.getVirtualToNode()).toBeNull();
    expect(g1.getBundleLinks()).toEqual([]);
    expect(a3.getBundleLinks()).toEqual(['L1']);
    expect(a3.getBundleLinkType('L1')).toBe('toNode');
  });

  test('跨分组：折叠两端后只展开一端时，另一端不提前恢复、无 bundleLink 残留', () => {
    const a3 = makeNode('a3');
    const c1 = makeNode('c1');
    const g1 = makeGroup('g1', [a3]);
    const g2 = makeGroup('g2', [c1]);
    const link = makeLink('xlink', a3, c1);
    a3.settBundleLink('xlink', 'fromNode');
    c1.settBundleLink('xlink', 'toNode');

    const nm = buildManager(link);
    nm.handleGroupCollapseChange(g1, true);
    nm.handleGroupCollapseChange(g2, true);
    expect(link.fromNode).toBe(g1);
    expect(link.toNode).toBe(g2);
    expect(g1.getBundleLinks()).toEqual(['xlink']);
    expect(g2.getBundleLinks()).toEqual(['xlink']);

    // 只展开 g1（g2 仍折叠）
    nm.handleGroupCollapseChange(g1, false);

    // from 端恢复；to 端不提前恢复
    expect(link.fromNode).toBe(a3);
    expect(link.toNode).toBe(g2);
    expect(link.getVirtualFromNode()).toBeNull();
    expect(link.getVirtualToNode()).toBe(c1);
    // g2 的 bundleLinks 应仍含 xlink（正确状态）
    expect(g2.getBundleLinks()).toEqual(['xlink']);
    // 隐藏节点 c1 不应被污染
    expect(c1.getBundleLinks()).toEqual([]);
  });

  test('跨分组：展开另一端后全链路恢复、无 bundleLink 残留', () => {
    const a3 = makeNode('a3');
    const c1 = makeNode('c1');
    const g1 = makeGroup('g1', [a3]);
    const g2 = makeGroup('g2', [c1]);
    const link = makeLink('xlink', a3, c1);
    a3.settBundleLink('xlink', 'fromNode');
    c1.settBundleLink('xlink', 'toNode');

    const nm = buildManager(link);
    nm.handleGroupCollapseChange(g1, true);
    nm.handleGroupCollapseChange(g2, true);
    nm.handleGroupCollapseChange(g1, false);
    nm.handleGroupCollapseChange(g2, false);

    expect(link.fromNode).toBe(a3);
    expect(link.toNode).toBe(c1);
    expect(g1.getBundleLinks()).toEqual([]);
    expect(g2.getBundleLinks()).toEqual([]);
    expect(a3.getBundleLinks()).toEqual(['xlink']);
    expect(c1.getBundleLinks()).toEqual(['xlink']);
  });

  test('重复折叠-展开循环稳定性（2 轮）', () => {
    const a3 = makeNode('a3');
    const a5 = makeNode('a5');
    const a6 = makeNode('a6');
    const g1 = makeGroup('g1', [a3, a5, a6]);
    const external = makeNode('ext');
    const inLink = makeLink('L_in', external, a3);
    a3.settBundleLink('L_in', 'fromNode');
    const outLink = makeLink('L_out', a6, external);
    a6.settBundleLink('L_out', 'fromNode');

    const nm: any = buildManager(null);
    nm.getElementById = (id: string) => {
      if (id === 'L_in') return inLink;
      if (id === 'L_out') return outLink;
      return null;
    };

    for (let round = 1; round <= 2; round++) {
      nm.handleGroupCollapseChange(g1, true);
      expect(inLink.toNode).toBe(g1);
      expect(outLink.fromNode).toBe(g1);
      expect(g1.getBundleLinks().sort()).toEqual(['L_in', 'L_out']);
      expect(a3.getBundleLinks()).toEqual([]);
      expect(a6.getBundleLinks()).toEqual([]);

      nm.handleGroupCollapseChange(g1, false);
      expect(inLink.toNode).toBe(a3);
      expect(outLink.fromNode).toBe(a6);
      expect(inLink.getVirtualToNode()).toBeNull();
      expect(outLink.getVirtualFromNode()).toBeNull();
      expect(g1.getBundleLinks()).toEqual([]);
      expect(a3.getBundleLinks().sort()).toEqual(['L_in']);
      expect(a6.getBundleLinks().sort()).toEqual(['L_out']);
    }
  });
});

describe('拓扑图节点和链路生命周期', () => {
  let harness: ReturnType<typeof createChartHarness> | undefined;
  let metrics: ReturnType<typeof mockChartTextHeight> | undefined;

  afterEach(() => {
    harness?.dispose();
    harness = undefined;
    metrics?.mockRestore();
    metrics = undefined;
  });

  function mountNetwork(
    hooks?: {
      locationChanged?: (nodes: TopoNode[]) => void;
      draw?: (context: CanvasRenderingContext2D) => void;
      drawSelected?: (context: CanvasRenderingContext2D) => void;
    },
    hoverToggle?: { enable: boolean; dotted: number[] },
    link?: Omit<LinkOption, 'curve'> & { curve?: { direction: { x: number; y: number }; type?: string } },
  ) {
    harness = createChartHarness('topo');
    metrics = mockChartTextHeight();
    const { chart } = harness;
    const option = { animation: false, type: 'topo', sync: true, hideScroll: true, series: [], hoverToggle, hooks: hooks && { draw: vi.fn(), ...hooks } };
    if (link) {
      // @ts-expect-error [topo-curve-direction-type] 方向被误声明为两个互斥向量的交集。
      chart.setOption({ ...option, link }, 'tvision');
    } else {
      chart.setOption(option, 'tvision');
    }
    return { ...harness, network: chart.network };
  }

  function createNetwork(
    hooks?: {
      locationChanged?: (nodes: TopoNode[]) => void;
      draw?: (context: CanvasRenderingContext2D) => void;
      drawSelected?: (context: CanvasRenderingContext2D) => void;
    },
    curveStyle = 'straight',
    hoverToggle?: { enable: boolean; dotted: number[] },
    link?: Omit<LinkOption, 'curve'> & { curve?: { direction: { x: number; y: number }; type?: string } },
  ) {
    const { chart, network, context, container } = mountNetwork(hooks, hoverToggle, link);
    const node = (id: string, x: number, y: number): ITopoNode => ({
      group: 'nodes', data: { id, name: id, animation: false }, position: { x, y },
      style: { width: 24, height: 24, color: '#0052d9' }, labels: [{ text: id }],
    });
    const edge: ITopoLink & { style: { curveStyle: string; cornerRadius: number } } = {
      group: 'edges', data: { id: '请求', name: '请求链路', source: '入口', target: '缓存' },
      style: { color: '#00a870', width: 2, curveStyle, cornerRadius: 6 },
    };
    function addGraph(entryX: number, entryY: number, cacheX: number, cacheY: number) {
      // @ts-expect-error [topo-add-link-type] network.add 运行时支持节点和链路共存。
      chart.network.add([node('入口', entryX, entryY), node('缓存', cacheX, cacheY), edge]);
    }
    addGraph(100, 120, 300, 180);
    chart.eventHandler.batchRun();
    chart.draw();
    return { chart, network, context, container, addGraph, node, edge };
  }

  test('批量添加后连接正确端点，更新同名节点保留链路和唯一 ID', () => {
    const { network, chart, context, node } = createNetwork();
    const first = network.getElementById('入口');
    const second = network.getElementById('缓存');
    const edge = network.getElementById('请求');
    expect(first).toBeInstanceOf(TopoNode);
    expect(edge).toBeInstanceOf(TopoLink);
    expect(edge).toMatchObject({ fromNode: first, toNode: second });
    expect(context.fillText.mock.calls.map(([text]) => text)).toEqual(expect.arrayContaining(['入口', '缓存']));

    network.add(node('入口', 140, 155));
    chart.eventHandler.batchRun();
    expect(network.getElements()).toHaveLength(3);
    expect(network.getElementById('入口')).toBe(first);
    expect(network.getElementById('请求')).toBe(edge);
    expect(network.save()).toEqual(expect.arrayContaining([
      { group: 'nodes', data: { id: '入口' }, position: { x: 140, y: 155 } },
      { group: 'nodes', data: { id: '缓存' }, position: { x: 300, y: 180 } },
    ]));
  });

  test('删除节点清理相连的链路，清空后可复用原 ID', () => {
    const { chart, network, addGraph } = createNetwork();
    network.remove('入口');
    chart.eventHandler.batchRun();
    expect(network.getElementById('入口')).toBeFalsy();
    expect(network.getElementById('请求')).toBeFalsy();
    expect(network.getElementById('缓存')).toBeInstanceOf(TopoNode);
    network.removeAll();
    chart.eventHandler.batchRun();
    expect(network.getElements()).toHaveLength(0);
    addGraph(160, 100, 240, 160);
    chart.eventHandler.batchRun();
    expect(network.getElementById('请求')).toBeInstanceOf(TopoLink);
    expect(network.getElements()).toHaveLength(3);
  });

  test.each([['LR', 'x'], ['TB', 'y']] as const)('Dagre %s 布局保持有向边顺序，向调用方通知布局完成', (rankdir, axis) => {
    const { network } = createNetwork();
    const onLayoutEnd = vi.fn();
    const align = { alignHCenter: true, alignVCenter: true, focusNodeId: '入口', onLayoutEnd, compactTree: true };
    network.layout('dagre', { rankdir }, align);
    const start = network.getElementById('入口').location;
    const end = network.getElementById('缓存').location;
    expect(end[axis]).toBeGreaterThan(start[axis]);
    expect(Object.values(start).every(Number.isFinite)).toBe(true);
    expect(Object.values(end).every(Number.isFinite)).toBe(true);
    expect(onLayoutEnd).toHaveBeenCalledOnce();
  });

  test.each(['GridLayout', 'ConcentricLayout', 'RadialLayout'])('%s 将节点布局到互异的有限坐标', (name) => {
    const { network } = createNetwork();
    const onLayoutEnd = vi.fn();
    network.layout(name, {}, {
      alignHCenter: true, alignVCenter: true, centerPoint: { x: 300, y: 180 }, onLayoutEnd,
    });
    const positions = network.save().map(item => item.position);
    expect(positions).toHaveLength(2);
    expect(positions[0]).not.toEqual(positions[1]);
    expect(positions.flatMap(({ x, y }) => [x, y]).every(Number.isFinite)).toBe(true);
    expect(onLayoutEnd).toHaveBeenCalledOnce();
  });

  test('拖动节点更新画布坐标并通知监听方，释放后停止更新', () => {
    const locationChanged = vi.fn();
    const { chart, network } = createNetwork({ locationChanged });
    const start = network.getElementById('入口');
    const point = pointMultiplyMatrix(start.location, getInverseMatrix(network.scrollView.getInverseMatrix(true)));
    const event = (x: number, y: number) => ({ offsetX: x, offsetY: y, preventDefault: vi.fn(), stopPropagation: vi.fn() });
    chart.eventHandler.mousedownListener(event(point.x, point.y));
    chart.eventHandler.mousemoveListener(event(point.x + 12, point.y + 10));
    const end = event(point.x + 30, point.y + 25);
    chart.eventHandler.mousemoveListener(end);
    const expected = network.scrollView.getPositionFromCanvas({ x: end.offsetX, y: end.offsetY });
    expect(start.location).toEqual(expected);
    expect(locationChanged).toHaveBeenCalledWith([start]);
    chart.eventHandler.mouseupListener(end);
    chart.eventHandler.mousemoveListener(event(point.x + 50, point.y + 60));
    expect(start.location).toEqual(expected);
    expect(locationChanged).toHaveBeenCalledOnce();
  });

  test('缩放按钮尊重上界，重置同时恢复滚动视图比例', () => {
    const { network } = createNetwork();
    network.setZoom(1.5, true);
    network.zoomOut();
    expect(network.getZoom()).toBeCloseTo(1.6);
    network.zoomIn();
    expect(network.getZoom()).toBeCloseTo(1.5);
    network.setZoom(2, true);
    network.zoomOut();
    expect(network.scrollView.getZoom()).toBe(2);
    network.zoomReset();
    expect(network.getZoom()).toBe(1);
    expect(network.scrollView.getZoom()).toBe(1);
  });

  test.each(['taxi', 'visio'])('%s 链路在节点之间正交转折，随端点移动重新计算', (curveStyle) => {
    const { network, context } = createNetwork(undefined, curveStyle);
    const link = network.getElementById('请求') as TopoLink;
    const line = link.createCurveLine();
    expect(line).toBeInstanceOf(TaxiLink);
    if (!(line instanceof TaxiLink)) throw new Error('应生成正交链路');
    line.calculateSize();
    const before = line.points.map(point => ({ ...point }));
    expect(before.length).toBeGreaterThanOrEqual(3);
    before.slice(1).forEach((point, index) => {
      expect(point.x === before[index].x || point.y === before[index].y).toBe(true);
    });
    const target = network.getElementById('缓存') as TopoNode;
    target.setLocation({ x: 340, y: 235 });
    link.calculateSize();
    const updated = link.createCurveLine();
    if (!(updated instanceof TaxiLink)) throw new Error('应继续使用正交链路');
    updated.calculateSize();
    expect(updated.points.at(-1)).not.toEqual(before.at(-1));
    context.lineTo.mockClear();
    context.quadraticCurveTo.mockClear();
    link.draw(context);
    if (curveStyle === 'visio') {
      expect(context.quadraticCurveTo).toHaveBeenCalled();
    } else {
      expect(context.lineTo).toHaveBeenCalled();
    }
  });

  test('卫星状态和提示内容更新后，悬停数据包含最新状态', () => {
    const { network, chart, container } = createNetwork();
    network.registerImages([{ id: '稼动状态', path: 'M0 0 L12 0 L12 12 Z', width: 12, height: 12, color: '#00a870' }]);
    expect(network.addAttachment('入口', {
      id: '延迟', name: '延迟监视', image: '稼动状态', position: { layout: 'top', offset: { x: 0, y: -8 } },
      size: { width: 12, height: 12 }, status: 'normal', tooltip: { value: 21 },
    })).toBe(true);
    expect(network.updateAttachmentStatus('入口', '延迟', 'warning')).toBe(true);
    expect(network.updateAttachmentTooltip('入口', '延迟', { value: 36 })).toBe(true);
    chart.eventHandler.batchRun();
    chart.draw();
    const node = network.getElementById('入口') as TopoNode;
    const attachment = node.getAttachmentById('延迟');
    const point = pointMultiplyMatrix(attachment.location, getInverseMatrix(network.scrollView.getInverseMatrix(true)));
    const hover = new TooltipHandler();
    const handleTooltip = vi.fn();
    expect(hover.concert(network.getElements())).toBe(true);
    hover.showTooltip(network.getElements(), { point, network, chart, handleTooltip, parentDom: container });
    expect(handleTooltip).toHaveBeenCalledWith(point, expect.arrayContaining([{
      items: expect.objectContaining({ group: 'attachments', attachmentId: '延迟', status: 'warning', tooltip: { value: 36 } }),
    }]));
    expect(container.style.cursor).toBe('pointer');
    expect(network.removeAttachment('入口', '延迟')).toBe(true);
    expect(network.removeAttachment('入口', '延迟')).toBe(false);
    expect(network.updateAttachmentStatus('入口', '延迟', 'normal')).toBe(false);
  });

  describe('[topo-link-hidden-target] 新链路的目标节点隐藏时不绘制链路', () => {
    let verifyDefect: () => void;

    beforeEach(() => {
      const { network, chart, edge } = createNetwork();
      network.remove('请求');
      chart.eventHandler.batchRun();
      const target = network.getElementById('缓存') as TopoNode;
      target.setVisible(false);
      expect(target.isVisible()).toBe(false);
      const newLink: ITopoLink = { ...edge, data: { ...edge.data, id: '隐藏目标' } };
      // @ts-expect-error [topo-add-link-type] network.add 运行时接受链路。
      network.add(newLink);
      const link = network.getElementById('隐藏目标');
      expect(link).toBeInstanceOf(TopoLink);
      const observed = link.isVisible();
      verifyDefect = () => {
        expect(observed).toBe(false);
      };
    });

    test('场景准备与正常行为', () => {
      expect(verifyDefect).toThrowError(expect.objectContaining({ name: 'AssertionError' }));
    });

    test.fails('目标缺陷断言', () => {
      verifyDefect();
    });
  });

  test('真实分组展开时包围子节点，折叠后迁移链路端点，展开时恢复', () => {
    const { chart, network, context, node } = createNetwork();
    const groupOption = {
      group: 'groups' as const,
      data: { id: '网络区', name: '网络区', collapsed: false },
      position: { x: 180, y: 130 },
      style: { width: 24, height: 24, color: '#0052d9', backgroundColor: '#00a870', backgroundOpacity: 0.4,
        border: 2, lineDash: [3, 2], paddings: { paddingLeft: 10, paddingRight: 10, paddingTop: 8, paddingBottom: 8 } },
    };
    const inGroup = node('区内节点', 140, 130);
    const childOption = { ...inGroup, data: { ...inGroup.data, parentId: '网络区' } };
    const edgeOption: ITopoLink = {
      group: 'edges', data: { id: '跨区链路', name: '跨区', source: '区内节点', target: '缓存' }, style: { width: 2 },
    };
    const elements = [groupOption, childOption, edgeOption];
    // @ts-expect-error [topo-add-link-type] network.add 运行时也支持 groups 和 edges。
    network.add(elements);
    chart.eventHandler.batchRun();
    const group = network.getElementById('网络区') as TopoGroup;
    const child = network.getElementById('区内节点') as TopoNode;
    const link = network.getElementById('跨区链路') as TopoLink;
    expect(group).toBeInstanceOf(TopoGroup);
    expect(group.getChildren()).toEqual([child]);
    expect(group.getGroupRect()).toEqual(child.getRect());
    const width = group.getNodeRect().width;
    context.setLineDash.mockClear();
    group.draw(context);
    expect(context.setLineDash).toHaveBeenCalledWith([3, 2]);

    const setCollapsed = (collapsed: boolean) => {
      const update = { ...groupOption, data: { ...groupOption.data, collapsed } };
      // @ts-expect-error [topo-add-link-type] 以组 ID 更新折叠态。
      network.add(update);
      chart.eventHandler.batchRun();
      group.draw(context);
    };
    setCollapsed(true);
    expect(group.isCollapsed()).toBe(true);
    expect(child.isVisible()).toBe(false);
    expect(link.fromNode).toBe(group);
    expect(group.getGroupRect()).toBeNull();
    expect(group.getNodeRect().width).not.toBe(width);

    setCollapsed(false);
    expect(child.isVisible()).toBe(true);
    expect(link.fromNode).toBe(child);
    expect(group.getNodeRect().width).toBe(width);
  });

  test('命中节点时发布单击和双击数据，点击空白清除选中', () => {
    const { chart, network } = createNetwork();
    const start = network.getElementById('入口') as TopoNode;
    const point = pointMultiplyMatrix(start.location, getInverseMatrix(network.scrollView.getInverseMatrix(true)));
    const groupId = 'topology-click-tests';
    const click = new ClickHandler();
    const { Event, EVENT_IDS } = UserEvent;
    const onClick = vi.fn();
    const onDoubleClick = vi.fn();
    Event.listen(EVENT_IDS.lineClick, onClick, groupId);
    Event.listen(EVENT_IDS.dbClick, onDoubleClick, groupId);
    try {
      const params = { point, network, dataContainer: chart.dataContainer, optionManager: chart.optionManager, lineClickGroupId: groupId };
      const nodes = [start, network.getElementById('缓存')];
      expect(click.concert(nodes)).toBe(true);
      click.click(nodes, params);
      expect(start.getSelected()).toBe(true);
      expect(onClick).toHaveBeenCalledWith(expect.objectContaining({ data: expect.objectContaining({ id: '入口', group: 'nodes' }) }));
      click.dbClick(nodes, params);
      expect(onDoubleClick).toHaveBeenCalledWith(expect.objectContaining({ data: expect.objectContaining({ id: '入口' }) }));
      click.click(nodes, { ...params, point: { x: 20, y: 20 } });
      expect(start.getSelected()).toBe(false);
      expect(onClick).toHaveBeenLastCalledWith(expect.objectContaining({ id: null }));
    } finally {
      Event.remove(EVENT_IDS.lineClick, onClick, groupId);
      Event.remove(EVENT_IDS.dbClick, onDoubleClick, groupId);
    }
  });

  test('鸟瞰图绘制节点与视窗，点击空白处移动主视图', () => {
    const { network, container, context } = createNetwork();
    context.clearRect.mockClear();
    const view = network.scrollView;
    view.setInnerViewRect({ x: 0, y: 0, width: 1000, height: 800 });
    view.setViewCenter({ x: 500, y: 400 });
    view.notifyChange();
    network.showOverview({ width: 180, height: 136, right: 12, bottom: 10 });
    const overview = Array.from(container.querySelectorAll('div')).find(div => (
      div.style.width === '180px' && div.style.height === '136px'
    ));
    expect(overview).toBeDefined();
    expect(overview.style.display).toBe('block');
    expect(overview.style.right).toBe('12px');
    expect(overview.querySelectorAll('canvas')).toHaveLength(2);
    expect(context.clearRect.mock.calls.filter(call => call.join(',') === '0,0,180,136')).toHaveLength(2);
    const moveCenter = vi.spyOn(view, 'setViewCenter');
    try {
      overview.dispatchEvent(new MouseEvent('mousedown', { clientX: 6, clientY: 6, bubbles: false, cancelable: true }));
      expect(moveCenter).toHaveBeenCalledOnce();
      expect(moveCenter).toHaveBeenCalledWith({ x: expect.any(Number), y: expect.any(Number) });
      expect(moveCenter.mock.lastCall[0]).not.toEqual({ x: 500, y: 400 });
    } finally {
      moveCenter.mockRestore();
    }
  });

  function createRoutedFan(
    horizontal: boolean, withMiddleNode: boolean, reversed: boolean, fanIn = false, nearby = false,
  ) {
    const { chart, network } = mountNetwork();
    const rankdir = horizontal ? (reversed ? 'RL' : 'LR') : (reversed ? 'BT' : 'TB');
    network.layoutManager.rankdir = rankdir;
    const position = (along: number, across: number) => {
      const main = reversed ? 480 - along : along;
      return horizontal ? { x: main, y: across } : { x: across, y: main };
    };
    const targetRank = nearby ? 160 : 300;
    const targets = withMiddleNode
      ? [80, 140, 200].map(across => [targetRank, across])
      : nearby ? [[180, 235], [160, 200], [170, 170]] : [[350, 235], [300, 200], [340, 170]];
    const group = (id: string, along: number, across: number) => ({
      group: 'groups',
      data: { id, name: id, collapsed: true },
      position: position(along, across),
      style: { width: 40, height: 40, color: '#0052d9' },
    });
    const links = targets.map((_, index) => ({
      group: 'edges',
      data: {
        id: `route-${index}`, name: '',
        source: fanIn ? `target-${index}` : 'hub',
        target: fanIn ? 'hub' : `target-${index}`,
      },
      style: { curveStyle: 'visio', cornerRadius: 5, portGap: 100, overlapShrinkStep: 12, width: 2 },
    }));
    // @ts-expect-error [topo-add-link-type] 批量创建分组和链路。
    network.add([group('hub', 100, 140), ...targets.map(([x, y], index) => group(`target-${index}`, x, y)), ...links]);
    chart.eventHandler.batchRun();
    const geometry = links.map(({ data }) => {
      const link = network.getElementById(data.id) as TopoLink;
      const route = link.buildVisioLink();
      route.calculateSize();
      return route.points.map(({ x, y }) => ({ along: horizontal ? x : y, across: horizontal ? y : x }));
    });
    return { geometry, unmirror: (along: number) => (reversed ? 480 - along : along) };
  }

  test.each([[true, false], [false, false], [true, true], [false, true]])('同侧端口按对端顺序分开并限制在节点边内（水平 %s，反向 %s）', (horizontal, reversed) => {
    const { geometry, unmirror } = createRoutedFan(horizontal, true, reversed);
    expect(geometry.map(points => points[0].across)).toEqual([128, 140, 152]);
    expect(geometry.map(points => unmirror(points[0].along))).toEqual([120, 120, 120]);
    expect(geometry.map(points => unmirror(points.at(-1).along))).toEqual([280, 280, 280]);
    expect(geometry[1]).toHaveLength(2);
    [geometry[0], geometry[2]].forEach((points) => {
      expect(points).toHaveLength(4);
      expect(unmirror(points[1].along)).toBe(188);
      expect(points[1].along).toBe(points[2].along);
    });
  });

  test.each([true, false])('没有中线节点时，靠内与靠外链路向相反方向分离（水平 %s）', (horizontal) => {
    const { geometry } = createRoutedFan(horizontal, false, false);
    expect(geometry.map(points => points[0].across)).toEqual([152, 140, 128]);
    expect(geometry.map(points => points[1].along)).toEqual([188, 200, 212]);
    for (const points of geometry) {
      expect(points[1].along).toBe(points[2].along);
      expect(points[1].along).toBeGreaterThan(points[0].along);
      expect(points[2].along).toBeLessThan(points.at(-1).along);
    }
  });

  test.each([true, false])('链路汇入时沿用目标端的端口顺序和避让坐标（水平 %s）', (horizontal) => {
    const { geometry } = createRoutedFan(horizontal, false, false, true);
    expect(geometry.map(points => points.at(-1).across)).toEqual([152, 140, 128]);
    expect(geometry.map(points => points.at(-1).along)).toEqual([120, 120, 120]);
    expect(geometry.map(points => points[1].along)).toEqual([188, 200, 212]);
  });

  test('悬停节点或链路时绘制移动的虚线，移出后复位', () => {
    const { chart, network, container, context } = createNetwork(undefined, 'straight', { enable: true, dotted: [6, 3] });
    const node = network.getElementById('入口') as TopoNode;
    const link = network.getElementById('请求') as TopoLink;
    const handler = new TooltipHandler();
    const dispatchAction = vi.fn((action) => chart.dispatchAction(action));
    const show = (p: { x: number; y: number }) => {
      const point = pointMultiplyMatrix(p, getInverseMatrix(network.scrollView.getInverseMatrix(true)));
      handler.showTooltip(network.getElements(), { point, network, chart, parentDom: container, dispatchAction });
    };

    expect(link.isAnimation()).toBe(false);
    show(node.location);
    expect(dispatchAction).toHaveBeenLastCalledWith(expect.objectContaining({
      type: 'highlight', seriesName: expect.arrayContaining(['入口', '缓存', '请求']), hovers: [node],
    }));
    expect(link.isAnimation()).toBe(true);
    show(link.getLinkLineCenter());
    expect(dispatchAction).toHaveBeenLastCalledWith(expect.objectContaining({ hovers: [link] }));
    const registered = vi.spyOn(link.getAnimationManager(), 'addAnimation');
    try {
      link.showAnimation(true);
      const core = registered.mock.lastCall[0];
      if (Array.isArray(core)) throw new Error('预期单条链路动画');
      const canvas = Object.assign(context, { lineDashOffset: 0 });
      const offsets: number[] = [];
      canvas.stroke.mockImplementation(() => { offsets.push(canvas.lineDashOffset); });
      core.callback(0);
      link.draw(canvas);
      core.callback(150);
      link.draw(canvas);
      expect(canvas.setLineDash).toHaveBeenCalledWith([6, 3]);
      expect(offsets.map(Math.abs)).toContain(6);
      show({ x: -100, y: -100 });
      expect(dispatchAction).toHaveBeenLastCalledWith({ type: 'downplay' });
      expect(link.isAnimation()).toBe(false);
      expect(chart.dataContainer.hoverData).toEqual([]);
      expect(container.style.cursor).toBe('move');
    } finally {
      registered.mockRestore();
    }
  });

  test('双向链路使用两条分离的二次曲线路径，箭头分别朝向各自目标', () => {
    const { chart, network, context, edge } = createNetwork();
    const reply: ITopoLink = {
      ...edge, data: { id: '响应', name: '响应链路', source: '缓存', target: '入口' },
    };
    // @ts-expect-error [topo-add-link-type] 批量添加第二条平行链路。
    network.add([reply]);
    chart.eventHandler.batchRun();
    const forward = network.getElementById('请求') as TopoLink;
    const backward = network.getElementById('响应') as TopoLink;
    forward.calculateSize();
    backward.calculateSize();
    const paths = [forward.createCurveLine(), backward.createCurveLine()];
    expect(paths.every(path => path instanceof DoubleCurveLine)).toBe(true);
    const [outbound, inbound] = paths as DoubleCurveLine[];
    expect(outbound.getArrow().arrowDirection.x).toBeGreaterThan(0);
    expect(inbound.getArrow().arrowDirection.x).toBeLessThan(0);
    expect(outbound.getFromToPoint().to).toEqual(outbound.getArrow().arrowHead);
    expect(inbound.getFromToPoint().to).toEqual(inbound.getArrow().arrowHead);
    expect(outbound.getLinkLineCenter().y).not.toBeCloseTo(inbound.getLinkLineCenter().y);
    context.quadraticCurveTo.mockClear();
    forward.draw(context);
    backward.draw(context);
    expect(context.quadraticCurveTo).toHaveBeenCalledTimes(4);
    expect(context.quadraticCurveTo.mock.calls.slice(0, 2)).not.toEqual(context.quadraticCurveTo.mock.calls.slice(2));
  });

  test('自环使用同节点的边界作为两端，绘制和命中共用一条贝塞尔曲线', () => {
    const { chart, network, context, edge } = createNetwork();
    const self: ITopoLink = { ...edge, data: { id: '自环', name: '自检', source: '入口', target: '入口' } };
    // @ts-expect-error [topo-add-link-type] 添加单条链路。
    network.add(self);
    chart.eventHandler.batchRun();
    const node = network.getElementById('入口') as TopoNode;
    const link = network.getElementById('自环') as TopoLink;
    link.calculateSize();
    expect(link.fromNode).toBe(node);
    expect(link.toNode).toBe(node);
    context.bezierCurveTo.mockClear();
    link.draw(context);
    const [curve] = context.bezierCurveTo.mock.calls;
    expect(curve).toHaveLength(6);
    expect(curve[4]).toBeLessThan(node.location.x);
    expect(curve.every(Number.isFinite)).toBe(true);
    const rect = link.getRect();
    expect(rect.x).toBeLessThan(node.location.x);
    expect(rect.height).toBeGreaterThan(0);
    const hit = vi.fn().mockReturnValue(true);
    Object.assign(context, { isPointInStroke: hit });
    context.bezierCurveTo.mockClear();
    expect(link.isSelected({ x: curve[4], y: curve[5] })).toBe(true);
    expect(hit).toHaveBeenCalledWith(curve[4], curve[5]);
    expect(context.bezierCurveTo).toHaveBeenCalledWith(...curve);
  });

  test('从联动状态进入不可选节点时停止此前链路动画', () => {
    const { chart, network, container, node } = createNetwork(undefined, 'straight', { enable: true, dotted: [6, 3] });
    const locked = node('不可选', 410, 200);
    locked.data.selectable = false;
    network.add(locked);
    chart.eventHandler.batchRun();
    const handler = new TooltipHandler();
    const show = (id: string) => {
      const target = network.getElementById(id) as TopoNode;
      const point = pointMultiplyMatrix(target.location, getInverseMatrix(network.scrollView.getInverseMatrix(true)));
      handler.showTooltip(network.getElements(), {
        point, network, chart, parentDom: container, dispatchAction: action => chart.dispatchAction(action),
      });
    };
    const link = network.getElementById('请求') as TopoLink;
    show('入口');
    expect(link.isAnimation()).toBe(true);
    show('不可选');
    expect(container.style.cursor).toBe('default');
    expect(chart.dataContainer.hoverData).toEqual([]);
    expect(link.isAnimation()).toBe(false);
  });

  test('内容节点的悬停和选中样式改变高度，四个端口仍位于当前边框中点', () => {
    const { chart, network, context, node } = createNetwork();
    const input = node('服务卡片', 200, 100);
    const card = {
      ...input,
      data: {
        ...input.data,
        content: {
          direction: 'horizontal',
          style: { width: 80, height: 32 },
          hoverStyle: { height: 40 },
          selectedStyle: { height: 48 },
          children: [{ text: '服务标题' }],
        },
      },
    };
    network.add(card);
    chart.eventHandler.batchRun();
    const pipeline = network.getElementById('服务卡片') as TopoNode;
    context.fillText.mockClear();
    pipeline.draw(context);
    expect(context.fillText).toHaveBeenCalledWith('服务标题', expect.any(Number), expect.any(Number));
    const { x, width } = pipeline.getNodeRect();
    expect(x + width / 2).toBe(200);
    expect(pipeline.getNodeRect()).toMatchObject({ y: 84, height: 32 });

    pipeline.setHover(true);
    pipeline.calculateSize();
    expect(pipeline.getNodeRect()).toMatchObject({ y: 80, height: 40 });

    pipeline.setSelected(true);
    pipeline.calculateSize();
    expect(pipeline.getNodeRect()).toMatchObject({ y: 76, height: 48 });
    expect(pipeline.getConnectPoints()).toEqual([
      { x: 200, y: 76 }, { x: x + width, y: 100 }, { x: 200, y: 124 }, { x, y: 100 },
    ]);
  });

  test('节点选中后调用选中绘制钩子，取消选中后恢复普通钩子', () => {
    const draw = vi.fn();
    const drawSelected = vi.fn();
    const { network, context } = createNetwork({ draw, drawSelected });
    const pipeline = network.getElementById('入口') as TopoNode;
    draw.mockClear();
    drawSelected.mockClear();
    pipeline.draw(context);
    pipeline.setSelected(true);
    pipeline.draw(context);
    pipeline.setSelected(false);
    pipeline.draw(context);

    expect(draw.mock.calls).toEqual([[context], [context]]);
    expect(drawSelected.mock.calls).toEqual([[context]]);
    expect(draw.mock.invocationCallOrder[0]).toBeLessThan(drawSelected.mock.invocationCallOrder[0]);
    expect(draw.mock.invocationCallOrder[1]).toBeGreaterThan(drawSelected.mock.invocationCallOrder[0]);
  });

  test('多边形节点绘制闭合六边形，圆角节点保留左右两个连线端口', () => {
    const { network, chart, context, node } = createNetwork();
    const polygon = node('六边形', 120, 140);
    const rounded = node('圆角矩形', 240, 140);
    const polygonStyle = { ...polygon.style, shape: 'polygon' };
    const roundedStyle = { ...rounded.style, width: 36, shape: 'rounded-rectangle' };
    network.add([{ ...polygon, style: polygonStyle }, { ...rounded, style: roundedStyle }]);
    chart.eventHandler.batchRun();

    const hexagon = network.getElementById('六边形') as TopoNode;
    context.moveTo.mockClear();
    context.lineTo.mockClear();
    context.closePath.mockClear();
    hexagon.draw(context);
    expect(context.moveTo).toHaveBeenCalledWith(120, 128);
    expect(context.lineTo).toHaveBeenCalledTimes(6);
    expect(context.lineTo).toHaveBeenLastCalledWith(120, 128);
    expect(context.closePath).toHaveBeenCalledOnce();

    const rectangle = network.getElementById('圆角矩形') as TopoNode;
    context.bezierCurveTo.mockClear();
    rectangle.draw(context);
    expect(context.bezierCurveTo).toHaveBeenCalledTimes(2);
    expect(rectangle.getConnectPoints()).toEqual([{ x: 222, y: 140 }, { x: 258, y: 140 }]);
  });

  test.each([
    ['自动缩放', 'auto', [92, 92, 16, 16]], ['原始尺寸', undefined, [94, 96, null, null]],
  ] as const)('注册图标按%s居中绘制，焦点环包围节点', (_mode, imageStyle, geometry) => {
    const { network, chart, context, node } = createNetwork();
    network.registerImages([{ id: '服务图标', path: 'M0 0 L12 0 L12 8 Z', width: 12, height: 8, color: '#0052d9' }]);
    const image = node('带图标', 100, 100);
    const data = { ...image.data, focus: true };
    const style = { ...image.style, width: 40, height: 40, image: '服务图标', imageStyle, background: { color: '#0052d9' } };
    network.add({ ...image, data, style });
    chart.eventHandler.batchRun();

    const pipeline = network.getElementById('带图标') as TopoNode;
    const draw = vi.spyOn(NodeImage.prototype, 'draw');
    context.arc.mockClear();
    try {
      pipeline.draw(context);
      expect(draw).toHaveBeenCalledOnce();
      expect(draw.mock.calls[0].slice(1, 5)).toEqual(geometry);
      expect(context.arc.mock.calls.some(([x, y, r]) => x === 100 && y === 100 && r === 28)).toBe(true);
    } finally {
      draw.mockRestore();
    }
  });

  test.each([
    ['unbundled-bazier', 'bezierCurveTo'], ['quadratic', 'quadraticCurveTo'],
  ] as const)('树形链路通过 %s 绘制，标签跟随曲线中点', (type, method) => {
    const { network, context } = createNetwork(undefined, 'straight', undefined, {
      curve: { type, direction: { x: 1, y: 0 } },
    });
    const link = network.getElementById('请求') as TopoLink;
    const route = link.createCurveLine() as TreeRelationLink;
    expect(route).toBeInstanceOf(TreeRelationLink);
    const { from, to } = route.getFromToPoint();
    const center = route.getLinkLineCenter();
    expect(center.x).toBeGreaterThan(from.x);
    expect(center.x).toBeLessThan(to.x);
    expect(center.y).toBeGreaterThan(from.y);
    expect(center.y).toBeLessThan(to.y);
    context[method].mockClear();
    context.fillText.mockClear();
    link.draw(context);
    expect(context[method]).toHaveBeenCalledOnce();
    expect(context[method].mock.calls[0].slice(-2)).toEqual([to.x, to.y]);
    expect(context.fillText.mock.calls.map(([label]) => label)).toContain('请求链路');
  });

  test.each(['Force2Layout', 'FruchtermanLayout'])('%s 单节点布局更新位置并通知完成', (layout) => {
    const { network, chart } = createNetwork();
    network.remove('缓存');
    chart.eventHandler.batchRun();
    const entry = network.getElementById('入口') as TopoNode;
    const initial = { ...entry.location };
    const complete = vi.fn();
    network.layout(layout, {}, {
      alignHCenter: false, alignVCenter: false, scrollFixed: true, onLayoutEnd: complete,
    });
    expect(entry.location).not.toEqual(initial);
    expect(Object.values(entry.location).every(Number.isFinite)).toBe(true);
    expect(complete).toHaveBeenCalledOnce();
  });

  test('展开的分组保留成员范围，折叠后用自定义内容绘制分组', () => {
    const { chart, network, context, node } = createNetwork();
    const groupOption = {
      group: 'groups' as const,
      position: { x: 110, y: 105 },
      data: {
        id: '资源组', name: '资源组', collapsed: true,
        content: { direction: 'horizontal', style: { height: 28 }, children: [{ text: '已折叠' }] },
      },
      style: { width: 24, height: 24, backgroundColor: '#0052d9', backgroundOpacity: 0.3, lineDash: [2, 3] },
    };
    const input = node('成员', 110, 105);
    const child = { ...input, data: { ...input.data, parentId: '资源组' } };
    // @ts-expect-error [topo-add-link-type] network.add 运行时支持分组与节点。
    network.add([groupOption, child]);
    chart.eventHandler.batchRun();
    const group = network.getElementById('资源组') as TopoGroup;
    const member = network.getElementById('成员') as TopoNode;
    context.fillText.mockClear();
    group.draw(context);
    expect(context.fillText.mock.calls.map(([text]) => text)).toContain('已折叠');
    expect(group.getNodeRect().height).toBe(28);
    expect(group.getGroupRect()).toBeNull();

    // @ts-expect-error [topo-add-link-type] network.add 运行时支持更新分组。
    network.add({ ...groupOption, data: { ...groupOption.data, collapsed: false } });
    chart.eventHandler.batchRun();
    context.fillText.mockClear();
    group.draw(context);
    expect(group.getGroupRect()).toEqual(member.getRect());
    expect(context.setLineDash).toHaveBeenCalledWith([2, 3]);
    expect(context.fillText.mock.calls.map(([text]) => text)).not.toContain('已折叠');
  });

  test('二次贝塞尔样式按源点到目标点的方向绘制，端点移动后更新', () => {
    const { network, context } = createNetwork(undefined, 'bezier');
    const link = network.getElementById('请求') as TopoLink;
    context.moveTo.mockClear();
    context.quadraticCurveTo.mockClear();
    link.draw(context);
    expect(context.moveTo).toHaveBeenCalledWith(100, 120);
    expect(context.quadraticCurveTo).toHaveBeenLastCalledWith(200, 150, 300, 180);

    link.toNode.setLocation({ x: 340, y: 160 });
    link.draw(context);
    expect(context.quadraticCurveTo).toHaveBeenLastCalledWith(220, 140, 340, 160);
  });

  test('ForceLayout 将实际模拟的位置应用到节点并通知布局完成', async () => {
    const { network } = createNetwork();
    const positionsBefore = network.save().map(item => item.position);
    const complete = vi.fn();
    await new Promise<void>((resolve) => {
      network.layoutManager.layout('ForceLayout', { alphaDecay: 1 }, {
        alignHCenter: false, alignVCenter: false, compactTree: false, onLayoutEnd: () => {
          complete();
          resolve();
        },
      });
    });
    const positionsAfter = network.save().map(item => item.position);
    expect(positionsAfter).not.toEqual(positionsBefore);
    expect(positionsAfter[0]).not.toEqual(positionsAfter[1]);
    expect(positionsAfter.flatMap(({ x, y }) => [x, y]).every(Number.isFinite)).toBe(true);
    expect(complete).toHaveBeenCalledOnce();
  });

  describe('[topo-rectangle-node-vertical-offset] 非正方形矩形节点的绘制边框与命中区域重合', () => {
    let verifyDefect: () => void;

    beforeEach(() => {
      const { network, chart, context, node } = createNetwork();
      const rectangle = node('矩形', 200, 140);
      const style = { ...rectangle.style, width: 64, height: 20, shape: 'rectangle' };
      network.add({ ...rectangle, style });
      chart.eventHandler.batchRun();
      const pipeline = network.getElementById('矩形') as TopoNode;
      const { x, y, width, height } = pipeline.getNodeRect();
      context.rect.mockClear();
      pipeline.draw(context);
      const observed = context.rect;
      verifyDefect = () => {
        expect(observed).toHaveBeenCalledWith(x, y, width, height);
      };
    });

    test('场景准备与正常行为', () => {
      expect(verifyDefect).toThrowError(expect.objectContaining({ name: 'AssertionError' }));
    });

    test.fails('目标缺陷断言', () => {
      verifyDefect();
    });
  });

  test('Dagre 默认布局支持从右向左，并在固定视口时保留当前缩放', () => {
    const { network } = createNetwork();
    network.setZoom(1.5, true);
    const complete = vi.fn();
    network.layout('dagre', { rankdir: 'RL' }, {
      alignHCenter: true, alignVCenter: false, scrollFixed: true, onLayoutEnd: complete,
    });
    expect(network.getElementById('入口').location.x).toBeGreaterThan(network.getElementById('缓存').location.x);
    expect(network.getZoom()).toBe(1.5);
    expect(complete).toHaveBeenCalledOnce();
  });

  describe('[topo-compact-reverse-rankdir] Dagre 紧凑布局保留从右向左的层级顺序', () => {
    let verifyDefect: () => void;

    beforeEach(() => {
      const { network } = createNetwork();
      const onLayoutEnd = vi.fn();
      const align = { alignHCenter: true, alignVCenter: false, compactTree: true, onLayoutEnd };
      network.layout('dagre', { rankdir: 'RL' }, align);
      expect(onLayoutEnd).toHaveBeenCalledOnce();
      const observed = network.getElementById('入口').location.x;
      verifyDefect = () => {
        expect(observed).toBeGreaterThan(network.getElementById('缓存').location.x);
      };
    });

    test('场景准备与正常行为', () => {
      expect(verifyDefect).toThrowError(expect.objectContaining({ name: 'AssertionError' }));
    });

    test.fails('目标缺陷断言', () => {
      verifyDefect();
    });
  });

  test('内联 SVG 附件按各自方位贴在非正方形节点外侧', () => {
    const { network, chart, context, node } = createNetwork();
    const input = node('应用', 220, 140);
    network.add({ ...input, style: { ...input.style, width: 60, height: 40 } });
    chart.eventHandler.batchRun();
    const positions = [
      { layout: 'left', x: 250, y: 135 }, { layout: 'right', x: 180, y: 135 },
      { layout: 'top', x: 215, y: 110 }, { layout: 'bottom', x: 215, y: 160 },
    ];
    const path = 'M0 0 L10 0 L10 10 Z';
    const svgOptions = [path, [{ d: path }], { path, width: 10, height: 10 }, path];
    positions.forEach(({ layout }, index) => {
      expect(network.addAttachment('应用', {
        id: layout, position: { layout }, size: { width: 10, height: 10 }, svg: svgOptions[index],
      })).toBe(true);
    });
    const app = network.getElementById('应用') as TopoNode;
    const drawIcon = vi.spyOn(NodeImage.prototype, 'draw');
    try {
      app.draw(context);
      expect(drawIcon).toHaveBeenCalledTimes(4);
      positions.forEach(({ layout, x, y }) => {
        expect(app.getAttachmentById(layout).location).toEqual({ x, y });
      });
    } finally {
      drawIcon.mockRestore();
    }
  });

  test('圆角矩形的状态后缀在主标签右侧绘制，预留独立的背景与边框', () => {
    const { network, chart, context, node } = createNetwork();
    const input = node('工作节点', 220, 140);
    const data = { ...input.data, nameSuffix: { text: '在线', backgroundColor: '#e8f8f2', borderColor: '#00a870' } };
    const style = { ...input.style, width: 165, height: 40, shape: 'rounded-rectangle', labelPosition: 'center' };
    network.add({ ...input, data, style });
    chart.eventHandler.batchRun();
    const app = network.getElementById('工作节点') as TopoNode;
    context.fillText.mockClear();
    context.stroke.mockClear();
    context.arc.mockClear();
    app.draw(context);
    expect(context.fillText.mock.calls.map(([label]) => label)).toEqual(['工作节点', '在线']);
    expect(context.stroke).toHaveBeenCalledTimes(2);
    expect(context.arc.mock.calls.length).toBeGreaterThan(4);
  });

  test('链路内容随悬停和选中状态布局，并纳入链路的绘制范围', () => {
    const { network, chart, context, edge } = createNetwork();
    network.remove('请求');
    chart.eventHandler.batchRun();
    const data = {
      ...edge.data,
      content: {
        direction: 'horizontal', style: { height: 24 },
        hoverStyle: { height: 50 }, selectedStyle: { height: 90 },
        children: [{ text: '请求速率' }],
      },
    };
    // @ts-expect-error [topo-add-link-type] network.add 运行时支持链路。
    network.add({ ...edge, data });
    chart.eventHandler.batchRun();
    const link = network.getElementById('请求') as TopoLink;
    context.fillText.mockClear();
    link.draw(context);
    expect(context.fillText.mock.calls.map(([label]) => label)).toContain('请求速率');

    const base = link.getRect();
    link.setHover(true);
    link.calculateSize();
    expect(link.getRect().height).toBeGreaterThanOrEqual(base.height);
    link.setSelected(true);
    link.calculateSize();
    expect(link.getRect().height).toBeGreaterThanOrEqual(90);
  });

  test('自定义链路标签收到普通斜线与自环的不同锚点，空名称时跳过绘制', () => {
    const drawLabel = vi.fn<(args: LinkDrawLabelParam) => void>();
    const { network, chart, context, edge } = createNetwork(undefined, 'straight', undefined, { drawLabel });
    const loop = { ...edge, data: { id: '循环', name: '循环', source: '入口', target: '入口' } };
    // @ts-expect-error [topo-add-link-type] network.add 运行时支持自环链路。
    network.add(loop);
    chart.eventHandler.batchRun();
    const line = network.getElementById('请求') as TopoLink;
    const self = network.getElementById('循环') as TopoLink;
    drawLabel.mockClear();
    context.fillText.mockClear();
    line.draw(context);
    self.draw(context);
    expect(drawLabel).toHaveBeenCalledTimes(2);
    const [normal, circular] = drawLabel.mock.calls.map(([args]) => args);
    expect(normal).toMatchObject({ ctx: context, id: '请求', labelPoint: { x: 200, y: 150 } });
    expect(normal.angle).toBeCloseTo(Math.atan2(60, 200));
    expect(circular).toMatchObject({ ctx: context, id: '循环', angle: -Math.PI / 4 });
    expect(circular.labelPoint.x).toBeLessThan(100);
    expect(context.fillText).not.toHaveBeenCalled();

    network.updateLink([{ data: { id: '请求', name: '' } }]);
    line.draw(context);
    expect(drawLabel).toHaveBeenCalledTimes(2);
  });

  test('隐藏全局标签时保留链路路径，不调用自定义标签绘制', () => {
    const drawLabel = vi.fn();
    const { network, context } = createNetwork(undefined, 'straight', undefined, { hideLabel: true, drawLabel });
    const link = network.getElementById('请求') as TopoLink;
    context.stroke.mockClear();
    context.fillText.mockClear();
    link.draw(context);
    expect(context.stroke).toHaveBeenCalled();
    expect(context.fillText).not.toHaveBeenCalled();
    expect(drawLabel).not.toHaveBeenCalled();
  });

  test('局部更新链路颜色保留名称，清空名称后默认标签消失', () => {
    const { network, chart, context } = createNetwork();
    const link = network.getElementById('请求') as TopoLink;
    network.updateLink([{ data: { id: '不存在' } }, { data: { id: '请求' }, style: { color: '#d54941' } }]);
    chart.eventHandler.batchRun();
    expect(link.color).toBe('#d54941');
    context.fillText.mockClear();
    link.draw(context);
    expect(context.fillText.mock.calls.map(([label]) => label)).toContain('请求链路');

    network.updateLink([{ data: { id: '请求', name: '响应' } }]);
    link.calculateSize();
    context.fillText.mockClear();
    link.draw(context);
    expect(context.fillText.mock.calls.map(([label]) => label)).toEqual(['响应']);

    network.updateLink([{ data: { id: '请求', name: '' } }]);
    context.fillText.mockClear();
    link.draw(context);
    expect(context.fillText).not.toHaveBeenCalled();
  });

  test('分组中的新成员在折叠时隐藏，展开后恢复可见并合并成员边界', () => {
    const { chart, network, node } = createNetwork();
    const groupInput = {
      group: 'groups',
      data: { id: '分组', name: '分组', collapsed: true },
      position: { x: 100, y: 100 },
      style: { labelPosition: 'top', width: 24, height: 24 },
    };
    // @ts-expect-error [topo-add-link-type] network.add 运行时支持分组。
    network.add(groupInput);
    const members = [node('成员甲', 130, 150), node('成员乙', 200, 160)]
      .map(input => ({ ...input, data: { ...input.data, parentId: '分组' } }));
    network.add(members);
    chart.eventHandler.batchRun();
    const group = network.getElementById('分组') as TopoGroup;
    const children = group.getChildren();
    expect(children.map(child => child.isVisible())).toEqual([false, false]);

    network.updateNode([{ ...groupInput, data: { ...groupInput.data, collapsed: false } }]);
    chart.eventHandler.batchRun();
    expect(children.map(child => child.isVisible())).toEqual([true, true]);
    expect(group.getGroupRect().width).toBeGreaterThan(children[0].getRect().width);
  });

  test('分组的 SVG 附件按展开边界定位，禁用图标仍绘制但不参与点击', () => {
    const { chart, network, context, node } = createNetwork();
    const path = 'M0 0 L10 0 L10 10 Z';
    const positions = ['left', 'right', 'top', 'bottom', 'right:middle', 'left:middle', 'top:middle', 'bottom:middle'];
    const groupInput = {
      group: 'groups',
      data: { id: '边框组', name: '边框组', collapsed: false },
      position: { x: 140, y: 130 },
      style: {
        width: 24, height: 24, border: 2,
        paddings: { paddingTop: 10, paddingBottom: 15, paddingLeft: 20, paddingRight: 25 },
      },
      attachments: positions.map(layout => ({
        id: layout, svg: path, size: { width: 10, height: 10 }, position: { layout, offset: { x: 2, y: 3 } },
        status: layout === 'bottom' ? 'disabled' : 'normal',
      })),
    };
    // @ts-expect-error [topo-add-link-type] network.add 运行时支持分组。
    network.add(groupInput);
    const child = node('组内', 140, 130);
    // @ts-expect-error [topo-parent-id-type] 运行时通过 parentId 关联分组。
    network.add({ ...child, data: { ...child.data, parentId: '边框组' } });
    chart.eventHandler.batchRun();
    const group = network.getElementById('边框组') as TopoGroup;
    const { x, y, width, height } = group.getGroupRect();
    const left = x - 20;
    const right = x + width + 25;
    const top = y - 10;
    const bottom = y + height + 15;
    const centerX = (left + right) / 2;
    const centerY = (top + bottom) / 2;
    const draw = vi.spyOn(NodeImage.prototype, 'draw');
    try {
      group.draw(context);
      expect(draw.mock.calls.map(([, x, y]) => [x, y])).toEqual([
        [left + 2, top + 3], [right + 2, top + 3], [centerX + 2, top + 3], [centerX + 2, bottom + 3],
        [right + 2, centerY + 3], [left + 2, centerY + 3], [centerX + 2, top + 3], [centerX + 2, bottom + 3],
      ]);
      expect(draw.mock.calls[3][5]).toBe('#bfbfbf');
      expect(group.getAttachmentById('bottom').isSelected({ x: centerX + 4, y: bottom + 5 })).toBe(false);
      const location = { x: centerX + 4, y: bottom + 5 };
      expect(group.getAttachmentById('bottom:middle').isSelected(location)).toBe(true);
      const eventPoint = pointMultiplyMatrix(location, getInverseMatrix(network.scrollView.getInverseMatrix(true)));
      const groupId = 'group-attachment-click';
      const onClick = vi.fn();
      const { Event, EVENT_IDS } = UserEvent;
      Event.listen(EVENT_IDS.lineClick, onClick, groupId);
      try {
        new ClickHandler().click([group], {
          point: eventPoint, network, optionManager: chart.optionManager,
          dataContainer: chart.dataContainer, lineClickGroupId: groupId,
        });
        expect(onClick).toHaveBeenCalledWith(expect.objectContaining({
          data: expect.objectContaining({ id: '边框组', attachmentId: 'bottom:middle', group: 'groups' }),
        }));
      } finally {
        Event.remove(EVENT_IDS.lineClick, onClick, groupId);
      }
    } finally {
      draw.mockRestore();
    }
  });

  test('分组远程图标在图片就绪后按尺寸和偏移绘制，并复用同一图片对象', () => {
    const { chart, network, context } = createNetwork();
    const urls = ['https://example.invalid/ready.png', 'https://example.invalid/missing.png'];
    const images = [document.createElement('img'), document.createElement('img')];
    const ImageConstructor = vi.fn(function () { return images.shift(); });
    vi.stubGlobal('Image', ImageConstructor);
    const [loaded, failed] = images;
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    try {
      const groupInput = {
        group: 'groups', position: { x: 120, y: 100 }, style: { width: 30, height: 30 },
        data: { id: '图标组', name: '图标组', collapsed: true },
        attachments: urls.map((imageUrl, index) => ({
          id: `图标${index}`, imageUrl, size: { width: 16, height: 12 },
          position: { layout: 'right:middle', offset: { x: 3, y: -5 } },
        })),
      };
      // @ts-expect-error [topo-add-link-type] network.add 运行时支持带附件的分组。
      network.add(groupInput);
      chart.eventHandler.batchRun();
      const group = network.getElementById('图标组') as TopoGroup;
      context.drawImage.mockClear();
      group.draw(context);
      expect(context.drawImage).not.toHaveBeenCalled();
      failed.dispatchEvent(new Event('error'));
      expect(log).toHaveBeenCalledWith(`Failed to load image: ${urls[1]}`);
      loaded.dispatchEvent(new Event('load'));
      const { x, y, width, height } = group.getNodeRect();
      context.drawImage.mockClear();
      group.draw(context);
      group.draw(context);
      expect(context.drawImage.mock.calls).toEqual(Array(2).fill([loaded, x + width + 3, y + height / 2 - 5, 16, 12]));
      expect(ImageConstructor).toHaveBeenCalledTimes(2);
    } finally {
      log.mockRestore();
      vi.unstubAllGlobals();
    }
  });

  describe('[topo-expanded-group-child-move] 移动展开分组的成员后，边框覆盖新位置', () => {
    let verifyDefect: () => void;

    beforeEach(() => {
      const { chart, network, node, context } = createNetwork();
      const groupInput = {
        group: 'groups',
        data: { id: '移动组', name: '移动组', collapsed: false },
        position: { x: 100, y: 100 },
        style: { width: 24, height: 24 },
      };
      // @ts-expect-error [topo-add-link-type] network.add 运行时支持分组。
      network.add(groupInput);
      const child = node('移动成员', 130, 150);
      const memberOption = { ...child, data: { ...child.data, parentId: '移动组' } };
      network.add(memberOption);
      chart.eventHandler.batchRun();
      const group = network.getElementById('移动组') as TopoGroup;
      const member = network.getElementById('移动成员') as TopoNode;
      group.draw(context);
      expect(group.getGroupRect()).toEqual(member.getRect());
      member.setLocation({ x: 270, y: 160 });
      chart.eventHandler.batchRun();
      chart.draw();
      expect(member.getRect().x).toBeGreaterThan(200);
      const observed = group.getGroupRect();
      verifyDefect = () => {
        expect(observed).toEqual(member.getRect());
      };
    });

    test('场景准备与正常行为', () => {
      expect(verifyDefect).toThrowError(expect.objectContaining({ name: 'AssertionError' }));
    });

    test.fails('目标缺陷断言', () => {
      verifyDefect();
    });
  });

  test.each([
    [undefined, 'bottom', 'top', true], ['LR', 'right', 'left', false],
  ] as const)('内容节点的 Visio 链路在方向 %s 时取对应端口，箭头落在目标边框', (rankdir, fromSide, toSide, rounded) => {
    const { chart, network, context, node, edge } = createNetwork();
    network.layoutManager.rankdir = rankdir;
    const cards = [node('源卡片', 120, 130), node('目标卡片', 360, 240)].map(input => ({
      ...input,
      data: {
        ...input.data,
        content: { direction: 'vertical', style: { width: 72, height: 40 }, children: [{ text: input.data.name }] },
      },
    }));
    const route = {
      ...edge,
      data: { id: '直角', name: '流转', source: '源卡片', target: '目标卡片' },
      style: { ...edge.style, curveStyle: 'visio', cornerRadius: rounded ? 8 : 0 },
    };
    network.add(cards);
    chart.eventHandler.batchRun();
    chart.draw();
    // @ts-expect-error [topo-add-link-type] network.add 运行时支持链路。
    network.add(route);
    chart.eventHandler.batchRun();
    const link = network.getElementById('直角') as TopoLink;
    const points = link.buildVisioLink();
    points.calculateSize();
    const sideIndex = { top: 0, right: 1, bottom: 2, left: 3 };
    expect(points.points[0]).toEqual(link.fromNode.getConnectPoints()[sideIndex[fromSide]]);
    expect(points.points.at(-1)).toEqual(link.toNode.getConnectPoints()[sideIndex[toSide]]);
    expect(points.getArrow().arrowHead).toEqual(points.points.at(-1));
    expect(points.points).toHaveLength(4);

    context.quadraticCurveTo.mockClear();
    context.lineTo.mockClear();
    link.draw(context);
    expect(context.quadraticCurveTo).toHaveBeenCalledTimes(rounded ? 2 : 0);
    const end = points.points.at(-1);
    expect(context.lineTo).toHaveBeenCalledWith(end.x, end.y);
  });

  test('从链路束移除一条链路后，剩余链接恢复单线路径和对应节点关系', () => {
    const { chart, network, edge } = createNetwork();
    const reply = { ...edge, data: { id: '响应', name: '响应', source: '缓存', target: '入口' } };
    // @ts-expect-error [topo-add-link-type] network.add 运行时支持链路数组。
    network.add([reply]);
    chart.eventHandler.batchRun();
    const request = network.getElementById('请求') as TopoLink;
    expect(request.createCurveLine()).toBeInstanceOf(DoubleCurveLine);
    expect(request.fromNode.getBundleLinks()).toEqual(expect.arrayContaining(['请求', '响应']));

    network.remove(['响应', '不存在']);
    chart.eventHandler.batchRun();
    expect(network.getElementById('响应')).toBeFalsy();
    expect(request.fromNode.getBundleLinks()).toEqual(['请求']);
    expect(request.toNode.getBundleLinks()).toEqual(['请求']);
    expect(request.createCurveLine()).not.toBeInstanceOf(DoubleCurveLine);
  });

  test('链路在曲线中心绘制已注册的 SVG 和位图附件，位图加载后可直接重绘', () => {
    const { network, chart, context, edge } = createNetwork();
    network.registerImages([{ id: '标签', path: 'M0 0 L8 0 L8 6 Z', width: 8, height: 6 }]);
    const image = document.createElement('img');
    const imageBase64 = 'data:image/png;base64,AA==';
    const registry = { id: '位图', imageBase64, width: 14, height: 10 };
    network.registerBase64Images([registry]);
    const createImage = vi.fn(function () { return image; });
    vi.stubGlobal('Image', createImage);
    const svg = vi.spyOn(NodeImage.prototype, 'draw');
    try {
      network.remove('请求');
      chart.eventHandler.batchRun();
      // @ts-expect-error [topo-add-link-type] network.add 运行时支持带附件的链路。
      network.add({ ...edge, attachments: [{ id: '图标', image: '标签' }, registry] });
      chart.eventHandler.batchRun();
      const link = network.getElementById('请求') as TopoLink;
      const { x, y } = link.createCurveLine().getLinkLineCenter();
      svg.mockClear();
      context.drawImage.mockClear();
      createImage.mockClear();
      link.draw(context);
      expect(svg.mock.calls[0].slice(1, 5)).toEqual([x - 4, y - 3, 8, 6]);
      expect(context.drawImage).not.toHaveBeenCalled();
      expect(image.src).toBe(imageBase64);
      image.dispatchEvent(new Event('load'));
      expect(context.drawImage).toHaveBeenCalledWith(image, x - 7, y - 5, 14, 10);
      createImage.mockClear();
      context.drawImage.mockClear();
      link.draw(context);
      expect(context.drawImage).toHaveBeenCalledWith(image, x - 7, y - 5, 14, 10);
      expect(createImage).not.toHaveBeenCalled();
    } finally {
      svg.mockRestore();
      vi.unstubAllGlobals();
    }
  });

  describe('[topo-link-label-update-stale] 局部换名在常规重绘中替换已计算的链路标签', () => {
    let verifyDefect: () => void;

    beforeEach(() => {
      const { network, chart, context } = createNetwork();
      expect(context.fillText.mock.calls.map(([text]) => text)).toContain('请求链路');
      network.updateLink([{ data: { id: '请求', name: '完成' } }]);
      chart.eventHandler.batchRun();
      const link = network.getElementById('请求') as TopoLink;
      expect(link.label).toBe('完成');
      context.fillText.mockClear();
      link.draw(context);
      const observed = context.fillText.mock.calls.map(([text]) => text);
      verifyDefect = () => {
        expect(observed).toEqual(['完成']);
      };
    });

    test('场景准备与正常行为', () => {
      expect(verifyDefect).toThrowError(expect.objectContaining({ name: 'AssertionError' }));
    });

    test.fails('目标缺陷断言', () => {
      verifyDefect();
    });
  });

  test('直线的点击容差可命中线旁的像素，禁用链路拒绝进入选中态', () => {
    const { network, chart, edge } = createNetwork();
    const line = network.getElementById('请求') as TopoLink;
    expect(line.isSelected({ x: 200, y: 151 })).toBe(true);
    expect(line.isSelected({ x: 200, y: 185 })).toBe(false);
    const disabled = { ...edge, data: { ...edge.data, id: '只读', selectable: false } };
    // @ts-expect-error [topo-add-link-type] network.add 运行时支持链路。
    network.add(disabled);
    chart.eventHandler.batchRun();
    const readOnly = network.getElementById('只读') as TopoLink;
    const click = new ClickHandler();
    const groupId = 'link-permission-click';
    const onClick = vi.fn();
    const { Event, EVENT_IDS } = UserEvent;
    Event.listen(EVENT_IDS.lineClick, onClick, groupId);
    try {
      const point = pointMultiplyMatrix({ x: 200, y: 150 }, getInverseMatrix(network.scrollView.getInverseMatrix(true)));
      const params = { point, network, optionManager: chart.optionManager, dataContainer: chart.dataContainer, lineClickGroupId: groupId };
      click.click([line], params);
      expect(line.getSelected()).toBe(true);
      expect(onClick).toHaveBeenCalledWith(expect.objectContaining({
        data: expect.objectContaining({ id: '请求', source: '入口', target: '缓存', group: 'edges' }),
      }));
      click.click([readOnly], params);
      expect(readOnly.isSelectable()).toBe(false);
      expect(readOnly.getSelected()).toBeFalsy();
      expect(onClick).toHaveBeenCalledOnce();
    } finally {
      Event.remove(EVENT_IDS.lineClick, onClick, groupId);
    }
  });

  describe('[topo-link-selectable-true] 显式允许交互的链路支持选中', () => {
    let verifyDefect: () => void;

    beforeEach(() => {
      const { network, chart, edge } = createNetwork();
      const input = { ...edge, data: { ...edge.data, id: '可选', selectable: true } };
      // @ts-expect-error [topo-add-link-type] network.add 运行时支持链路。
      network.add(input);
      chart.eventHandler.batchRun();
      const link = network.getElementById('可选') as TopoLink;
      expect(link.isSelectable()).toBe(true);
      link.setSelected(true);
      const observed = link.getSelected();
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

  test.each([
    [true, true, [127, 140, 127]], [false, true, [127, 140, 127]],
    [true, false, [124, 130, 142]], [false, false, [124, 130, 142]],
  ] as const)('近距离 Visio 避让压缩步长，折点留在端口之间（水平 %s，中线节点 %s）', (horizontal, center, bends) => {
    const { geometry } = createRoutedFan(horizontal, center, false, false, true);
    expect(geometry.map(points => points[1].along)).toEqual(bends);
    expect(geometry[1]).toHaveLength(center ? 2 : 4);
    geometry.filter(points => points.length === 4).forEach(([start, bendIn, bendOut, end]) => {
      expect(bendIn.along).toBe(bendOut.along);
      expect(bendIn.along).toBeGreaterThanOrEqual(start.along + 4);
      expect(bendOut.along).toBeLessThanOrEqual(end.along - 4);
    });
  });

  test('折叠分组的自定义内容在悬停和选中时刷新，选中优先并在取消后恢复', () => {
    const { chart, network, context } = mountNetwork();
    const groupInput = {
      group: 'groups', position: { x: 280, y: 150 }, style: { width: 42, height: 28 },
      data: {
        id: '样式组', name: '样式组', collapsed: true,
        content: {
          direction: 'horizontal', style: { height: 26 }, hoverStyle: { height: 38 }, selectedStyle: { height: 54 },
          children: [{ text: '自定义分组' }],
        },
      },
    };
    // @ts-expect-error [topo-add-link-type] network.add 运行时支持分组。
    network.add(groupInput);
    chart.eventHandler.batchRun();
    const group = network.getElementById('样式组') as TopoGroup;
    const expectHeight = (height: number) => {
      chart.eventHandler.batchRun();
      context.fillText.mockClear();
      group.draw(context);
      expect(group.getNodeRect()).toMatchObject({ y: 150 - height / 2, height });
      expect(context.fillText.mock.calls.map(([text]) => text)).toContain('自定义分组');
    };
    expectHeight(26);
    group.setHover(true);
    expectHeight(38);
    group.setSelected(true);
    expectHeight(54);
    group.setSelected(false);
    expectHeight(38);
    group.setHover(false);
    expectHeight(26);
  });

  test.each([true, false])('切换深色主题会刷新现有链路标签，同时保留拓扑数据（已开启鸟瞰图 %s）', (overview) => {
    const { chart, network, context, container } = createNetwork();
    if (overview) network.showOverview({ width: 140, height: 100 });
    const canvasCount = container.querySelectorAll('canvas').length;
    const link = network.getElementById('请求') as TopoLink;
    const styleContext = context as typeof context & { fillStyle: string };
    const fills: string[] = [];
    context.fillText.mockImplementation((text: string) => {
      if (text === '请求链路') fills.push(styleContext.fillStyle);
    });
    const option = { animation: false, type: 'topo', sync: true, hideScroll: true, series: [] };
    link.draw(context);
    expect(fills.at(-1)).toBe('#000');
    chart.setOption(option, 'dark');
    chart.eventHandler.batchRun();
    expect(chart.network).toBe(network);
    expect(network.getElementById('请求')).toBe(link);
    expect(chart.optionManager.isDarkTheme()).toBe(true);
    expect(container.querySelectorAll('canvas')).toHaveLength(canvasCount);
    fills.length = 0;
    link.draw(context);
    expect(fills).toEqual(['rgba(255, 255, 255, 0.90)']);
  });

  describe('[topo-link-label-keeps-dark-color] 切回浅色主题后链路标签恢复浅色主题文字色', () => {
    let verifyDefect: () => void;

    beforeEach(() => {
      const { chart, network, context } = createNetwork();
      const option = { animation: false, type: 'topo', sync: true, hideScroll: true, series: [] };
      const link = network.getElementById('请求') as TopoLink;
      const styleContext = context as typeof context & { fillStyle: string };
      const fills: string[] = [];
      context.fillText.mockImplementation((label: string) => {
        if (label === '请求链路') fills.push(styleContext.fillStyle);
      });
      link.draw(context);
      expect(fills).toEqual(['#000']);

      chart.setOption(option, 'dark');
      chart.eventHandler.batchRun();
      fills.length = 0;
      link.draw(context);
      expect(fills).toEqual(['rgba(255, 255, 255, 0.90)']);

      chart.setOption(option, 'tvision');
      chart.eventHandler.batchRun();
      expect(chart.optionManager.isDarkTheme()).toBe(false);
      expect(chart.optionManager.getFromOption('link.textStyle.color')).toBeUndefined();
      fills.length = 0;
      link.draw(context);
      const observed = fills;
      verifyDefect = () => {
        expect(observed).toEqual(['#000']);
      };
    });

    test('场景准备与正常行为', () => {
      expect(verifyDefect).toThrowError(expect.objectContaining({ name: 'AssertionError' }));
    });

    test.fails('目标缺陷断言', () => {
      verifyDefect();
    });
  });

  test.each([true, false])('极近内容节点的 Visio 链路仍使用对应的边中点（反向 %s）', (reverse) => {
    const { chart, network, node, edge } = createNetwork();
    network.layoutManager.rankdir = reverse ? 'BT' : 'TB';
    const endpoints = [node('近端', 220, 124), node('远端', 225, 100)].map(input => ({
      ...input,
      data: {
        ...input.data,
        content: { direction: 'horizontal', style: { height: 20 }, children: [{ text: input.data.name }] },
      },
    }));
    network.add(endpoints);
    chart.eventHandler.batchRun();
    chart.draw();
    const [first, second] = reverse ? endpoints : [...endpoints].reverse();
    const input = {
      ...edge,
      data: { id: '反向紧邻', name: '', source: first.data.id, target: second.data.id },
      style: { ...edge.style, curveStyle: 'visio' },
    };
    // @ts-expect-error [topo-add-link-type] network.add 运行时支持链路。
    network.add(input);
    chart.eventHandler.batchRun();
    const link = network.getElementById('反向紧邻') as TopoLink;
    const path = link.buildVisioLink();
    path.calculateSize();
    const [source, firstBend, lastBend, destination] = path.points;
    expect(source).toEqual(link.fromNode.getConnectPoints()[reverse ? 0 : 2]);
    expect(destination).toEqual(link.toNode.getConnectPoints()[reverse ? 2 : 0]);
    expect(firstBend).toEqual({ x: source.x, y: (source.y + destination.y) / 2 });
    expect(lastBend).toEqual({ x: destination.x, y: firstBend.y });
    expect(path.getArrow().arrowHead).toEqual(destination);
  });
});

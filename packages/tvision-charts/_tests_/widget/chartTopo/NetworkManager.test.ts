// @vitest-environment jsdom
import { describe, expect, test, vi } from 'vitest';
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
import NetworkManager from '@tvision-charts/src/widget/chartTopo/NetworkManager';
import TopoNode from '@tvision-charts/src/widget/chartTopo/TopoNode';
import EventHandler from '@tvision-charts/src/event/EventHandler';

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

  test('移动端触摸拖拽节点：绑定 touch 监听并驱动节点移动', () => {
    const container = document.createElement('div');
    const eventHandler = new EventHandler();
    const node: any = makeNode('n1');
    node.getRect = () => ({ x: 100, y: 100, width: 50, height: 50 });
    node.setSelected = vi.fn();
    node.getData = () => ({ id: 'n1', grabbable: true });
    node.setLocation = vi.fn();

    const nm: any = Object.create(NetworkManager.prototype);
    nm.eventHandler = eventHandler;
    nm.optionManager = {
      getFromOption: (key: string) => (key === 'hideScroll' ? true : undefined),
    };
    nm.birdEye = { update: vi.fn() };
    nm.scrollView = {
      onMouseMove: vi.fn(),
      onMouseUp: vi.fn(),
      onMouseWheel: vi.fn(),
      onMouseDown: vi.fn(),
      getPositionFromCanvas: (pos: any) => pos,
      inScrollBarRect: () => false,
      canDragView: () => true,
    };
    nm.extendParam = { container, dataContainer: { pipelines: [node] } };
    nm.getElementById = () => node;
    nm.dragInfo = { status: 0, dragTarget: null, lastEvtPos: null };
    nm.onMouseDown = nm.onMouseDown.bind(nm);
    nm.onMouseUp = nm.onMouseUp.bind(nm);
    nm.onMouseMove = nm.onMouseMove.bind(nm);

    let cleanup: any;
    const addEventListenerSpy = vi.spyOn(container, 'addEventListener');
    nm.initListener({
      effect: (_key: string, fun: () => () => void) => {
        cleanup = fun();
      },
    });
    expect(container.style.touchAction).toBe('none');
    expect(addEventListenerSpy.mock.calls.map(call => call[0]))
      .toEqual(expect.arrayContaining(['touchstart', 'touchmove', 'touchend', 'touchcancel']));

    const touchAt = (x: number, y: number) => ({ clientX: x, clientY: y, identifier: 1 });
    eventHandler.touchstartListener({
      touches: [touchAt(110, 110)],
      changedTouches: [touchAt(110, 110)],
      target: container,
      preventDefault: vi.fn(),
      stopPropagation: vi.fn(),
    });
    expect(node.setSelected).toHaveBeenCalledWith(true);

    // 第一次 move 仅从 DRAG_START 进入 DRAGGING，后续 move 才更新节点位置
    eventHandler.touchmoveListener({
      touches: [touchAt(120, 120)],
      changedTouches: [touchAt(120, 120)],
      target: container,
      preventDefault: vi.fn(),
    });
    eventHandler.touchmoveListener({
      touches: [touchAt(160, 160)],
      changedTouches: [touchAt(160, 160)],
      target: container,
      preventDefault: vi.fn(),
    });
    expect(node.setLocation).toHaveBeenCalledWith({ x: 160, y: 160 });

    eventHandler.touchendListener({
      touches: [],
      changedTouches: [touchAt(160, 160)],
      target: container,
      preventDefault: vi.fn(),
    });
    cleanup();
    expect(container.style.touchAction).toBe('');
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
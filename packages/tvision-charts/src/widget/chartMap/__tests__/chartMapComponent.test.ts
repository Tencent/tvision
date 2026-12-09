// @vitest-environment jsdom
import { afterEach, describe, expect, test, vi, beforeEach } from 'vitest';
import { createChartHarness, mockChartTextHeight } from '../../../../tests/support/chartHarness';
import Chart from '../../../chart';
import { pointMultiplyMatrix } from '../../../utils/matrixUtil';
import ChartMap from '../chartMap';
import Animation from '../../../animation/animation';
import type { VisualMapOption } from '../../../export/visual-map';
import VisualMapForDrag from '../../../component/visualMap/visualMapForDrag';
import { SouthChinaSeaRender } from '../SouthChinaSea';
import { FlowLink, Scatter } from '../scatter';
import TooltipHandler from '../TooltipHandler';

describe('地图区域、名称映射和提示', () => {
  let harness: ReturnType<typeof createChartHarness> | undefined;
  let metrics: ReturnType<typeof mockChartTextHeight> | undefined;

  afterEach(() => {
    harness?.dispose();
    harness = undefined;
    metrics?.mockRestore();
    metrics = undefined;
  });

  function renderMap(
    emphasis?: { itemStyle: { areaColor: string } },
    visualMap?: VisualMapOption,
    withNodes = false,
    settings: { projected?: boolean; inset?: boolean; regionalNode?: boolean } = {},
  ) {
    const mapType = settings.projected ? 'coverage-projected-regions' : 'coverage-region-interactions';
    const ring = (west: number, south: number, east: number, north: number) => [
      [west, south], [west, north], [east, north], [east, south], [west, south],
    ];
    Chart.registerMap(mapType, {
      type: 'FeatureCollection',
      'hc-transform': settings.projected ? { default: { crs: 'EPSG:4326', rotation: Math.PI / 2 } } : undefined,
      features: [
        { type: 'Feature', properties: { name: '西区' }, geometry: { type: 'Polygon', coordinates: [ring(10, 30, 20, 40)] } },
        { type: 'Feature', properties: { name: '岛区' }, geometry: {
          type: 'MultiPolygon', coordinates: [[ring(30, 30, 34, 40), ring(31, 36, 33, 38).reverse()], [ring(36, 30, 40, 40)]],
        } },
      ],
    });
    harness = createChartHarness('map');
    metrics = mockChartTextHeight();
    const { chart, context, container } = harness;
    const onNodeClick = vi.fn();
    const onLinkClick = vi.fn();
    const option = {
      visualMap,
      showSouthChinaSea: settings.inset,
      animation: false,
      geo: { roam: true, moveLimit: { horizontal: '10%' }, scaleLimit: { min: '50%', max: '110%' } },
      series: [{
        type: 'map' as const, name: '区域请求数', mapType, nameMap: { 西区: '服务西区' },
        defaultValue: '-', data: [{ name: '服务西区', value: 12, ...(settings.regionalNode && {
          id: 'region-node', animation: false, color: '#00a870', symbolSize: ({ value }) => value / 3,
        }) }],
        nodes: withNodes ? [
          { id: 'west', longitude: settings.projected ? -35 : 15, latitude: settings.projected ? 15 : 35, value: 12, symbolSize: ({ value }) => value / 2,
            text: '西区探针', textStyle: { fontSize: '12px' }, onClick: onNodeClick, animation: false },
          { id: 'east', x: 430, y: 200, value: 20, symbolSize: 4, animation: false },
          { id: 'invalid' },
        ] : undefined,
        links: withNodes ? [
          { source: 'west', target: 'east', linkWidth: 2, color: '#0052d9', onClick: onLinkClick, animation: false,
            state: { hover: { lineStyle: { color: '#d54941', width: 5 } } } },
          { source: 'west', target: 'missing', animation: false },
        ] : undefined,
        label: { show: true }, itemStyle: { areaColor: '#0052d9' }, emphasis,
      }],
    };
    chart.setOption(option, 'tvision');
    chart.eventHandler.batchRun();
    chart.draw();
    const regions = chart.dataContainer.getPipelines().filter((item): item is ChartMap => item instanceof ChartMap);
    expect(regions).toHaveLength(2);
    const manager = regions[0].getChartMapManager();
    function project(lon: number, lat: number) {
      const [x, y] = manager.getProjection()(lon, lat);
      return pointMultiplyMatrix({ x, y }, manager.createMatrix());
    }
    return { chart, context, container, regions, project, manager, onNodeClick, onLinkClick };
  }

  test('多面区域命中两处岛屿，岛屿间隙不命中并保留默认数据', () => {
    const { regions: [west, islands], project, context } = renderMap();
    expect(west.isInPolygon(project(15, 35))).toBe(true);
    expect(islands.isInPolygon(project(32, 35))).toBe(true);
    expect(islands.isInPolygon(project(38, 35))).toBe(true);
    expect(islands.isInPolygon(project(35, 35))).toBe(false);
    expect(islands.data).toMatchObject({ name: '岛区', value: '-' });
    expect(context.fillText.mock.calls.map(([text]) => text)).toEqual(expect.arrayContaining(['岛区', '服务西区']));
  });

  test('提示使用区域别名和数据，离开时清除选中状态', () => {
    const { regions, project, container, context } = renderMap({ itemStyle: { areaColor: '#d54941' } });
    const handler = new TooltipHandler();
    const handleTooltip = vi.fn();
    const [west] = regions;
    const inside = project(15, 35);
    expect(handler.concert(regions)).toBe(true);
    handler.showTooltip(regions, { point: inside, parentDom: container, handleTooltip });
    expect(handleTooltip).toHaveBeenCalledWith(inside, [{ items: [
      expect.objectContaining({ name: '服务西区', value: 12, seriesName: '区域请求数' }),
    ] }]);
    expect(container.style.cursor).toBe('pointer');
    expect(west.getSelected()).toBe(true);
    west.draw(context);
    expect(west.getTopLayerLocalEle().emphasis.isVisible()).toBe(true);
    handler.showTooltip(regions, { point: inside, parentDom: container, handleTooltip, isCancel: true });
    expect(west.getSelected()).toBe(false);
    west.draw(context);
    expect(west.getTopLayerLocalEle().emphasis.isVisible()).toBe(false);
    expect(container.style.cursor).toBe('default');
    expect(handleTooltip).toHaveBeenCalledOnce();
  });

  test('拖动和滚轮缩放受边界约束，区域命中跟随新投影', () => {
    const { manager, regions: [west], project } = renderMap();
    const original = { ...manager.getRectForMap() };
    const midpoint = (rect: typeof original) => ({ x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 });
    manager.onMouseDown({ offsetX: 200, offsetY: 150 });
    manager.onMouseMove({ offsetX: 600, offsetY: 150 });
    manager.onMouseUp();
    const moved = { ...manager.getRectForMap() };
    expect(midpoint(moved).x - midpoint(original).x).toBeCloseTo(original.width * 0.1);
    manager.onMouseMove({ offsetX: 100, offsetY: 100 });
    expect(manager.getRectForMap()).toEqual(moved);
    const center = midpoint(moved);
    const preventDefault = vi.fn();
    manager.onMouseWheel({ offsetX: center.x, offsetY: center.y, wheelDelta: 120, preventDefault });
    expect(preventDefault).toHaveBeenCalledOnce();
    const zoomed = manager.getRectForMap();
    expect(zoomed.width).toBeCloseTo(original.width * 1.1);
    expect(midpoint(zoomed).x).toBeCloseTo(center.x);
    expect(west.isInPolygon(project(15, 35))).toBe(true);
  });

  describe('[map-multipolygon-interior-ring] 多面区域的内环留空且不参与命中', () => {
    let verifyDefect: () => void;

    beforeEach(() => {
      const {
        regions: [, islands],
        project,
      } = renderMap();
      const observed = islands.isInPolygon(project(32, 37));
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

  test('经纬度气泡随地图拖动，像素气泡保持原位，流向线沿新端点重绘', () => {
    const { chart, context, manager, project, onNodeClick } = renderMap(undefined, undefined, true);
    const nodes = chart.topLayer.list.data.filter((item): item is Scatter => item instanceof Scatter);
    const links = chart.topLayer.list.data.filter((item): item is FlowLink => item instanceof FlowLink);
    expect(nodes.map(node => node.getId())).toEqual(['west', 'east']);
    expect(links).toHaveLength(1);
    const [west, east] = nodes;
    const [flow] = links;
    expect(west.getPosition()).toEqual(project(15, 35));
    expect(east.getPosition()).toEqual({ x: 430, y: 200 });
    expect(west.radius).toBe(6);
    expect(west.isHover(west.getPosition())).toBe(true);
    expect(west.isHover({ x: west.x - 10, y: west.y })).toBeFalsy();
    expect(west.getRect().width).toBeGreaterThan(12);
    expect(context.fillText.mock.calls.map(([label]) => label)).toContain('西区探针');

    const { x, y } = west.getPosition();
    chart.handleMouseClickListener({ offsetX: x, offsetY: y, stopPropagation: vi.fn() });
    expect(onNodeClick).toHaveBeenCalledOnce();
    manager.onMouseDown({ offsetX: 120, offsetY: 150 });
    manager.onMouseMove({ offsetX: 140, offsetY: 160 });
    manager.onMouseLeave();
    expect(west.x).toBeCloseTo(x + 20);
    expect(west.y).toBeCloseTo(y + 10);
    expect(east.getPosition()).toEqual({ x: 430, y: 200 });
    flow.getRect();
    context.quadraticCurveTo.mockClear();
    flow.draw(context);
    expect(flow.fromPoint).toEqual(west.getPosition());
    expect(context.quadraticCurveTo).toHaveBeenCalledWith(flow.controlPoint.x, flow.controlPoint.y, east.x, east.y);
    const leave = flow.buildHoverFinishTask();
    expect(flow.getLineStyleForDraw()).toEqual({ color: '#d54941', lineWidth: 5 });
    leave();
    expect(flow.getLineStyleForDraw()).toEqual({ color: '#0052d9', lineWidth: 2 });
  });

  test('连续视觉映射拖动后重新着色区域和气泡', () => {
    const { chart, regions: [west] } = renderMap(undefined, {
      min: 0, max: 24, text: ['高', '低'], inRange: { color: ['#000000', '#ffffff'] },
    }, true);
    const visualMap = chart.barLayer.list.data.find((item): item is VisualMapForDrag => item instanceof VisualMapForDrag);
    expect(visualMap).toBeDefined();
    const originalColor = west.getVisualMapColor();
    expect(originalColor).toBeTruthy();
    const node = chart.topLayer.list.data.find((item): item is Scatter => item instanceof Scatter && item.getId() === 'west');
    visualMap.visualMapBar.setStartPercent(0.75, false);
    expect(node.visualMapColor).toBe(west.getVisualMapColor());
    expect(west.getVisualMapColor()).not.toBe(originalColor);
  });

  test('分段视觉映射按数值着色，默认值没有落入数值段', () => {
    const { regions: [west, islands] } = renderMap(undefined, {
      pieces: [{ gte: 0, lt: 10, color: '#0052d9' }, { gte: 10, color: '#d54941' }],
    });
    expect(west.getVisualMapColor()).toBe('#d54941');
    expect(islands.getVisualMapColor()).toBeUndefined();
  });

  test('气泡透明度和流向箭头按动画进度绘制，无需等待计时器', () => {
    const { chart, context } = renderMap(undefined, undefined, true);
    const bubble = chart.topLayer.list.data.find((item): item is Scatter => item instanceof Scatter);
    const flow = chart.topLayer.list.data.find((item): item is FlowLink => item instanceof FlowLink);
    const run = vi.spyOn(Animation.prototype, 'run').mockImplementation(() => {});
    try {
      bubble.setAnimation(true);
      bubble.draw(context);
      const bubbleTask = bubble.animationTask;
      bubbleTask.core.callback(bubbleTask.core.millisecond / 2);
      expect(bubble.opactity).toBeCloseTo(0.5);
      bubbleTask.done();
      bubble.draw(context);
      expect(bubble.animationTask).not.toBe(bubbleTask);

      flow.setAnimation(true);
      flow.calculateSize();
      flow.draw(context);
      const linkTask = flow.animationTask;
      linkTask.core.callback(linkTask.core.millisecond / 2);
      const { x, y } = flow.arrowPoint;
      expect(x).toBeGreaterThan(Math.min(flow.fromPoint.x, flow.toPoint.x));
      expect(x).toBeLessThan(Math.max(flow.fromPoint.x, flow.toPoint.x));
      context.translate.mockClear();
      flow.draw(context);
      expect(context.translate).toHaveBeenCalledWith(x, y);
      linkTask.done();
      flow.draw(context);
      expect(flow.animationTask).not.toBe(linkTask);
    } finally {
      run.mockRestore();
    }
  });

  test('预投影坐标与带旋转的地理气泡落在同一个区域', () => {
    const { chart, regions: [west], project } = renderMap(undefined, undefined, true, { projected: true });
    const bubble = chart.topLayer.list.data.find((item): item is Scatter => item instanceof Scatter && item.getId() === 'west');
    const { x, y } = project(15, 35);
    expect(bubble.x).toBeCloseTo(x);
    expect(bubble.y).toBeCloseTo(y);
    expect(west.isInPolygon(bubble.getPosition())).toBe(true);
  });

  test('区域中心气泡按数据计算半径并使用数据颜色', () => {
    const { regions: [west], context } = renderMap(undefined, undefined, false, { regionalNode: true });
    const { scatter } = west.getTopLayerLocalEle();
    const { x, y, width, height } = west.rect;
    expect(scatter.getId()).toBe('region-node');
    expect(scatter.x).toBeCloseTo(x + width / 2);
    expect(scatter.y).toBeCloseTo(y + height / 2);
    expect(scatter.radius).toBe(4);
    const canvas = Object.assign(context, { fillStyle: '' });
    scatter.draw(canvas);
    expect(canvas.fillStyle).toBe('#00a870');
  });

  test('区域高亮按动画进度绘制边框，取消后清理动画和绘制区域', () => {
    const { regions: [west], context } = renderMap({ itemStyle: { areaColor: '#d54941' } });
    const emphasis = west.getTopLayerLocalEle().emphasis;
    const canvas = Object.assign(context, { lineWidth: 0, fillStyle: '', strokeStyle: '' });
    const tasks: Animation[] = [];
    const run = vi.spyOn(Animation.prototype, 'run').mockImplementation(function (this: Animation) { tasks.push(this); });
    try {
      west.setSelected(true);
      west.draw(canvas);
      emphasis.setItemStyle({ areaColor: '#d54941', borderColor: '#0052d9', borderWidth: 4 });
      expect(emphasis.getRect()).toMatchObject({ width: west.rect.width, height: west.rect.height });
      emphasis.draw(canvas);
      expect(tasks).toHaveLength(1);
      tasks[0].core.callback(tasks[0].core.millisecond / 2);
      emphasis.draw(canvas);
      expect(canvas.lineWidth).toBe(2);
      expect(canvas.strokeStyle).toBe('#0052d9');
      expect(canvas.fillStyle).toBe('#d54941');
      west.setSelected(false);
      west.draw(canvas);
      expect(emphasis.isVisible()).toBe(false);
      expect(tasks[0].hasDone()).toBe(true);
      emphasis.calculateSize();
      expect(emphasis.getRect()).toBeNull();
    } finally {
      run.mockRestore();
    }
  });

  test('流向线命中只交给范围内的 Canvas 路径，并转发点击', () => {
    vi.useFakeTimers();
    try {
      const { chart, context, onLinkClick } = renderMap(undefined, undefined, true);
      const link = chart.topLayer.list.data.find((item): item is FlowLink => item instanceof FlowLink);
      const hitStroke = vi.fn().mockReturnValue(true);
      Object.assign(context, { isPointInStroke: hitStroke });
      expect(link.isHover({ x: -100, y: -100 })).toBe(false);
      expect(hitStroke).not.toHaveBeenCalled();
      const { x, y, width, height } = link.getRect();
      const point = { x: x + width / 2, y: y + height / 2 };
      chart.handleMouseClickListener({ offsetX: point.x, offsetY: point.y, stopPropagation: vi.fn() });
      expect(hitStroke).toHaveBeenCalledWith(point.x, point.y);
      expect(onLinkClick).toHaveBeenCalledOnce();
    } finally {
      vi.runOnlyPendingTimers();
      vi.useRealTimers();
    }
  });

  test('南海插图在图像加载完成后绘制到右下角', () => {
    const loading: HTMLImageElement[] = [];
    const NativeImage = window.Image;
    vi.stubGlobal('Image', function () {
      const img = new NativeImage();
      loading.push(img);
      return img;
    });
    try {
      const { chart, context, manager } = renderMap(undefined, undefined, false, { inset: true });
      const inset = chart.topLayer.list.data.find((item): item is SouthChinaSeaRender => item instanceof SouthChinaSeaRender);
      const region = manager.getRectForMap();
      const rect = inset.getRect();
      expect(rect.x + rect.width).toBeCloseTo(region.x + region.width);
      expect(rect.y + rect.height).toBeCloseTo(region.y + region.height);
      context.drawImage.mockClear();
      inset.draw(context);
      expect(context.drawImage).not.toHaveBeenCalled();
      expect(loading).toHaveLength(1);
      loading[0].dispatchEvent(new Event('load'));
      inset.draw(context);
      expect(context.drawImage).toHaveBeenCalledWith(loading[0], rect.x, rect.y, rect.width, rect.height);
    } finally {
      vi.unstubAllGlobals();
    }
  });

  describe('[map-initial-bubble-visual-map] 分段色在首帧同步应用到区域和同值气泡', () => {
    let verifyDefect: () => void;

    beforeEach(() => {
      const {
        chart,
        regions: [west],
      } = renderMap(
        undefined,
        {
          pieces: [{ gte: 10, color: '#d54941' }],
        },
        true,
      );
      expect(west.getVisualMapColor()).toBe('#d54941');
      const bubble = chart.topLayer.list.data.find(
        (item): item is Scatter => item instanceof Scatter && item.getId() === 'west',
      );
      expect(bubble).toBeDefined();
      const observed = bubble.visualMapColor;
      verifyDefect = () => {
        expect(observed).toBe(west.getVisualMapColor());
      };
    });

    test('场景准备与正常行为', () => {
      expect(verifyDefect).toThrowError(expect.objectContaining({ name: 'AssertionError' }));
    });

    test.fails('目标缺陷断言', () => {
      verifyDefect();
    });
  });
});

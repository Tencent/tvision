import { workloads, denseMap, trend, spike } from './workloads.mjs';
import { coordinateZoomReady } from './interaction-ready.mjs';
import { createOptions as bar } from '../../site/src/demos/bar/group-bar/options';
import { createOptions as funnel } from '../../site/src/demos/funnel/basic-funnel/options';
import { createOptions as gauge } from '../../site/src/demos/gauge/basic-gauge/options';
import { createOptions as hbar } from '../../site/src/demos/hbar/basic-hbar/options';
import { createOptions as heatMap } from '../../site/src/demos/heatmap/basic-heat-map/options';
import { createOptions as liquidFill } from '../../site/src/demos/liquid-fill/basic-liquid-fill/options';
import { createOptions as pie } from '../../site/src/demos/pie/basic-pie/options';
import { createOptions as radar } from '../../site/src/demos/radar/basic-radar/options';
import { createOptions as sankey } from '../../site/src/demos/sankey/basic-sankey/options';
import { createOptions as wordcloud } from '../../site/src/demos/wordcloud/basic-wordcloud/options';

const demo = (type, options) => ({ type, options });

function zoomedDemo(type, options, valueAxis = false) {
  return {
    type,
    options: () => ({ ...options(), dataZoom: { start: 0, end: 1 } }),
    interact: chart => {
      const coordinate = chart.coordinateControl.coordinate;
      const previous = valueAxis
        ? coordinate.getHorizontalAxisByIndex(0).getScaleInfo()
        : chart.optionManager.getIndexRange();
      chart.changeProgress(valueAxis ? 0 : 0.25, valueAxis ? 1 : 0.75, 0.25, 0.75);
      return previous;
    },
    isInteractionReady: coordinateZoomReady,
    verifyInteraction: (chart, previous) => {
      const coordinate = chart.coordinateControl.coordinate;
      if (valueAxis) {
        const current = coordinate.getHorizontalAxisByIndex(0).getScaleInfo();
        if (coordinate.getBottomPercent() !== 0.25 || coordinate.getTopPercent() !== 0.75
          || !(current.minSupport > previous.minSupport && current.maxSupport < previous.maxSupport)) {
          throw new Error('数值轴缩放后未缩小绘制范围');
        }
      } else {
        const current = chart.optionManager.getIndexRange();
        if (chart.progressBar.getLeftBtnValue() !== 0.25 || chart.progressBar.getRightBtnValue() !== 0.75
          || !(current.startIndex > previous.startIndex || current.endIndex < previous.endIndex)) {
          throw new Error('类目缩放后未缩小绘制范围');
        }
      }
    },
  };
}

const zigzag = i => (i * 37 % 257) + 30 * Math.sin(i / 50);

function line(points, sampling, interact = false, signal = zigzag) {
  return {
    load: points,
    type: 'line',
    options: () => {
      const labels = Array.from({ length: points }, (_, i) => String(i));
      const data = labels.map((_, i) => signal(i));
      return {
        xAxis: { type: 'category', data: labels },
        yAxis: { type: 'value' },
        dataZoom: { start: 0, end: 1 },
        series: [{ type: 'line', name: '流量', data, sampling, smooth: false, showSymbol: false }],
      };
    },
    verify: chart => {
      const series = chart.dataContainer.getPipelines().find(item => item.valueArray?.length === points);
      if (!series) throw new Error(`未加载完整的 ${points} 个折线点`);
    },
    interact: interact ? chart => chart.changeProgress(0.25, 0.60) : undefined,
    isInteractionReady: coordinateZoomReady,
    verifyInteraction: chart => {
      const { startIndex, endIndex } = chart.optionManager.getIndexRange();
      const expectedStart = Math.round((points - 1) * 0.25);
      const expectedEnd = Math.round((points - 1) * 0.60);
      const series = chart.dataContainer.getPipelines().find(item => item.valueArray?.length === points);
      const drawn = series?.pointInfoListForDraw?.length;
      if (chart.progressBar.getLeftBtnValue() !== 0.25 || chart.progressBar.getRightBtnValue() !== 0.60
        || startIndex !== expectedStart || endIndex !== expectedEnd
        || !(drawn > 0 && drawn <= expectedEnd - expectedStart + 1)
        || (!sampling && drawn !== expectedEnd - expectedStart + 1)) {
        throw new Error('折线图缩放后未应用指定数据窗口或绘制点数不正确');
      }
    },
  };
}

function topology(side) {
  const count = side * side;
  const edges = 2 * side * (side - 1);
  return {
    load: count,
    type: 'topo',
    options: () => ({ type: 'topo', series: [] }),
    graph: () => {
      const nodes = [];
      const links = [];
      for (let y = 0; y < side; y++) {
        for (let x = 0; x < side; x++) {
          const id = `n-${x}-${y}`;
          nodes.push({
            group: 'nodes', data: { id, name: id },
            position: { x: 20 + x * 29, y: 20 + y * 29 },
            style: { width: 12, height: 12, color: '#0052d9' },
          });
          if (x > 0) links.push(edge(id, `n-${x - 1}-${y}`));
          if (y > 0) links.push(edge(id, `n-${x}-${y - 1}`));
        }
      }
      return nodes.concat(links);
    },
    verify: chart => {
      const elements = chart.network.getElements();
      const links = elements.filter(item => item.fromNode && item.toNode);
      if (links.length !== edges || elements.length - links.length !== count) {
        throw new Error(`预期 ${count} 个节点 / ${edges} 条链路，实际 ${elements.length - links.length} / ${links.length}`);
      }
    },
    interact: chart => chart.network.setZoom(1.2, true),
    verifyInteraction: chart => {
      if (chart.network.getZoom() !== 1.2) throw new Error('拓扑图未应用目标缩放比例');
    },
  };
}

function edge(source, target) {
  return { group: 'edges', data: { id: `${source}>${target}`, source, target, name: '' }, style: { width: 1 } };
}

const words = ['绘制', '数据', '坐标', '视口', '折线', '柱形', '节点', '遮罩', '交互', '系列', '图例', '缩放'];
const mapName = 'benchmark-regions';

export const representative = {
  'line-10000': line(10_000, false, true),
  'bar-group': zoomedDemo('bar', bar, true),
  'flame-stack': demo('flame', () => ({
    series: [{ type: 'flame', data: { name: '入口', value: 100, children: [
      { name: '解析', value: 75, fillColor: '#0052d9', children: [{ name: '解码', value: 40 }] },
      { name: '写入', value: 25, fillColor: '#d54941' },
    ] } }],
  })),
  'funnel-basic': demo('funnel', funnel),
  'gauge-basic': demo('gauge', gauge),
  'hbar-basic': demo('HBar', hbar),
  'heatmap-basic': zoomedDemo('heatMap', heatMap),
  'liquidfill-basic': demo('liquidFill', liquidFill),
  'pie-basic': demo('pie', pie),
  'radar-basic': demo('radar', radar),
  'sankey-basic': demo('sankey', sankey),
  'wordcloud-basic': demo('wordcloud', wordcloud),
  'topo-grid-1024': topology(32),
  'scatter-points': demo('scatter', () => ({
    xAxis: { type: 'value' }, yAxis: { type: 'value' },
    series: [{ type: 'scatter', data: Array.from({ length: 320 }, (_, i) => [i % 40, i * 37 % 75]) }],
  })),
  'treemap-nested': demo('treemap', () => ({
    series: [{ type: 'treemap', data: ['研发', '设计', '平台'].map((name, i) => ({
      name, children: Array.from({ length: 6 }, (_, j) => ({ name: `${name}-${j + 1}`, value: (i + 2) * (j + 1) })),
    })) }],
  })),
  'wordcloud-shape-mask': demo('wordcloudShape', () => ({
    wordcloudShape: {
      shape: { type: 'geometric', shape: 'circle' }, random: false,
      layoutMode: 'default', fontSizeRange: [18, 45], fillingTimes: 1,
      fillingInitialFontSize: 8, fillingDeltaFontSize: 2,
    },
    series: [{ type: 'wordcloudShape', data: words.map((name, i) => ({ name, value: 60 - 3 * i })) }],
  })),
  'swimlane-status': demo('swimLane', () => ({
    status: [{ name: '成功', color: '#00a870' }, { name: '失败', color: '#d54941' }],
    swimAxis: { type: 'value' },
    series: [{ type: 'swimLane', name: '状态', symbolSize: 6,
      data: Array.from({ length: 120 }, (_, i) => [1_700_000_000_000 + i * 1000, `服务 ${i % 6}`, i % 9 ? '成功' : '失败']),
    }],
  })),
  'map-regions': {
    settleBeforeInteraction: true,
    ...demo('map', () => ({
      geo: { roam: true },
      series: [{ type: 'map', name: '请求数', mapType: mapName,
        itemStyle: { areaColor: '#0052d9' },
        data: [{ name: '西区', value: 20 }, { name: '东区', value: 35 }],
      }],
    })),
    interact: chart => {
      const manager = chart.dataContainer.getPipelines().find(pipe => pipe.getChartMapManager)?.getChartMapManager();
      if (!manager) throw new Error('地图未创建缩放管理器');
      const before = { ...manager.getRectForMap() };
      manager.onMouseWheel({
        offsetX: before.x + before.width / 2,
        offsetY: before.y + before.height / 2,
        wheelDelta: 120,
        preventDefault() {},
        stopPropagation() {},
      });
      return { manager, before };
    },
    verifyInteraction: (_chart, { manager, before }) => {
      const after = manager.getRectForMap();
      const center = rect => [rect.x + rect.width / 2, rect.y + rect.height / 2];
      if (!(after.width > before.width && after.height > before.height)
        || center(after).some((value, index) => Math.abs(value - center(before)[index]) > 0.01)) {
        throw new Error(`地图缩放未放大区域或偏离缩放中心 ${JSON.stringify({ before, after })}`);
      }
    },
    register: Chart => Chart.registerMap(mapName, {
      type: 'FeatureCollection',
      features: ['西区', '东区'].map((name, i) => {
        const west = 100 + i * 8;
        return {
          type: 'Feature', properties: { name },
          geometry: { type: 'Polygon', coordinates: [[[west, 30], [west, 36], [west + 6, 36], [west + 6, 30], [west, 30]]] },
        };
      }),
    }),
  },
};

function lineResize(points, signal) {
  return { ...line(points, false, false, signal), widths: [480, 960] };
}

function lineUpdate(points, signal) {
  return {
    ...line(points, false, false, signal),
    replacement() {
      const options = this.options();
      options.series[0].data = options.series[0].data.map((value, i) =>
        signal === zigzag ? value + 100 : signal(i + 137));
      return options;
    },
  };
}

export const stress = {
  ...workloads,
  'map-400x128': { ...representative['map-regions'], ...denseMap },
  'line-50000-unsampled': line(50_000, false, true),
  'line-100000-sampled': line(100_000, true, true),
  'line-50000-update': lineUpdate(50_000, zigzag),
  'line-50000-resize': lineResize(50_000, zigzag),
  'line-trend-100000-unsampled': line(100_000, false, true, trend),
  'line-trend-100000-sampled': line(100_000, true, true, trend),
  'line-trend-100000-resize': lineResize(100_000, trend),
  'line-spike-100000-update': lineUpdate(100_000, spike),
  'topo-grid-10000': topology(100),
};

export const manualStress = {
  'line-100000-unsampled': line(100_000, false, true),
  'line-100000-update': lineUpdate(100_000, zigzag),
  'line-100000-resize': lineResize(100_000, zigzag),
  'line-1000000-unsampled': line(1_000_000, false, true),
  'line-1000000-sampled': line(1_000_000, true, true),
};

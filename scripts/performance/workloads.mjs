// Recreate mutable options for every iteration. Keep the input independent of wall time.
const list = (length, make) => Array.from({ length }, (_, i) => make(i));
const names = n => list(n, i => 'N' + i);
const values = (n, offset = 0) => list(n, i => 1 + (i * 37 + offset * 17) % 100);
const scenario = (type, load, options) => ({ type, load, options });
const single = (type, load, data, extra = {}) => scenario(type, load, () => ({
  series: [{ type, ...extra, data: data() }],
}));
const words = count => list(count, i => ({ name: 'W' + i, value: count - i }));

function grid(type) {
  return {
    type, load: 6, updates: 5,
    options(index, tick) {
      const value = 20 + (index * 7 + tick * 11) % 60;
      const data = type === 'gauge' ? [{ name: 'CPU', value }] : [value / 100, value / 200];
      return { series: [{ type, name: 'CPU', min: 0, max: 100, data }] };
    },
  };
}

function tree() {
  return list(100, group => ({
    name: 'G' + group,
    value: 100,
    children: list(100, i => ({ name: group + '-' + i, value: 1 })),
  }));
}

// Phase shifts give each series its own repeatable signal.
export function trend(i, series = 0) {
  const t = i + series * 137;
  return 45 + 18 * Math.sin(t / 450) + 6 * Math.sin(t / 73) + 0.6 * Math.sin(t * 1.31);
}

export function spike(i, series = 0) {
  const distance = Math.abs((i + series * 101) % 997 - 500);
  return trend(i, series) + 90 * Math.max(0, 1 - distance / 8);
}

function multiLine(count, points, signal) {
  return {
    ...scenario('line', count * points, () => ({
      xAxis: { type: 'category', data: names(points) },
      yAxis: { type: 'value' },
      series: list(count, i => ({
        type: 'line', name: 'L' + i, data: signal ? list(points, j => signal(j, i)) : values(points, i),
        showSymbol: false, sampling: false,
      })),
    })),
    verify(chart) {
      const lines = chart.dataContainer.getPipelines().filter(item => item.valueArray?.length === points);
      if (lines.length !== count) throw new Error(`预期 ${count} 条各含 ${points} 点的折线`);
    },
  };
}

export const workloads = {
  'line-50x1000': multiLine(50, 1000),
  'line-10x10000': multiLine(10, 10_000),
  'line-trend-50x1000': multiLine(50, 1000, trend),
  'line-spike-10x10000': multiLine(10, 10_000, spike),
  'bar-10x1000': scenario('bar', 10_000, () => ({
    xAxis: { type: 'category', data: names(1000) },
    yAxis: { type: 'value' },
    series: list(10, i => ({ type: 'bar', name: 'B' + i, data: values(1000, i) })),
  })),
  'hbar-1000x10': scenario('HBar', 10_000, () => ({
    xAxis: { type: 'value' },
    yAxis: { type: 'category', data: names(1000) },
    series: list(1000, i => ({
      type: 'HBar', name: 'N' + i, names: names(10), data: values(10, i), maxData: list(10, () => 100),
    })),
  })),
  'pie-500': single('pie', 500, () => words(500)),
  'scatter-50000': scenario('scatter', 50_000, () => ({
    xAxis: { type: 'value' }, yAxis: { type: 'value' },
    series: [{ type: 'scatter', data: list(50_000, i => [i % 250, (i * 37 + Math.floor(i / 250)) % 200]) }],
  })),
  'heatmap-200x200': scenario('heatMap', 40_000, () => ({
    xBuckets: 200, yBuckets: 200,
    xAxis: { type: 'category', data: names(40_000) }, yAxis: { type: 'value' },
    series: [{ type: 'heatMap', data: list(40_000, i => (i * 37) % 200) }],
  })),
  'radar-50x50': scenario('radar', 2500, () => ({
    radar: { indicator: names(50).map(name => ({ name, max: 100 })) },
    series: [{ type: 'radar', data: list(50, i => ({ name: 'R' + i, value: values(50, i) })) }],
  })),
  'gauge-6x5-updates': grid('gauge'),
  'liquidfill-6x5-updates': grid('liquidFill'),
  'funnel-200': single('funnel', 200, () => words(200), { min: 0, max: 200 }),
  'sankey-500': scenario('sankey', 500, () => ({
    series: [{
      type: 'sankey', data: names(500).map(name => ({ name })),
      // Five layers of 100 nodes. Each node links to two nodes in the next layer.
      links: list(400, i => [0, 1].map(offset => ({
        source: 'N' + i, target: 'N' + (i - i % 100 + 100 + (i + offset) % 100), value: offset + 1,
      }))).flat(),
    }],
  })),
  'treemap-10000': single('treemap', 10_000, tree),
  'flame-10000': single('flame', 10_000, () => ({ name: 'Root', value: 10_000, children: tree() })),
  'wordcloud-1000': single('wordcloud', 1000, () => words(1000), { sizeRange: [8, 20] }),
  'wordcloud-shape-500': scenario('wordcloudShape', 500, () => ({
    wordcloudShape: {
      shape: { type: 'geometric', shape: 'circle' }, random: false,
      layoutMode: 'default', fontSizeRange: [8, 20], fillingTimes: 1, fillingInitialFontSize: 6, fillingDeltaFontSize: 2,
    },
    series: [{ type: 'wordcloudShape', data: words(500) }],
  })),
  'swimlane-10000': scenario('swimLane', 10_000, () => ({
    status: [{ name: 'OK', color: '#00a870' }, { name: 'Error', color: '#d54941' }],
    swimAxis: { type: 'value' },
    series: [{ type: 'swimLane', name: 'Services', symbolSize: 3,
      data: list(10_000, i => [1_700_000_000_000 + Math.floor(i / 50) * 1000, 'S' + i % 50, i % 9 ? 'OK' : 'Error']),
    }],
  })),
};

const mapType = 'stress-regions';
export const denseMap = {
  load: 400 * 128,
  options: () => ({
    geo: { roam: true },
    series: [{ type: 'map', mapType, itemStyle: { areaColor: '#0052d9' }, data: words(400) }],
  }),
  register: Chart => Chart.registerMap(mapType, {
    type: 'FeatureCollection',
    features: list(400, i => {
      const ring = list(128, j => {
        const angle = j * Math.PI / 64;
        const radius = 0.4 + 0.05 * Math.sin(9 * angle);
        return [100 + i % 20 + radius * Math.cos(angle), 20 + Math.floor(i / 20) - radius * Math.sin(angle)];
      });
      return {
        type: 'Feature', properties: { name: 'W' + i },
        geometry: { type: 'Polygon', coordinates: [[...ring, ring[0]]] },
      };
    }),
  }),
};

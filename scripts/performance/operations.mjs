// Always regenerate options. The chart may normalize its input in place.
export function replacementOptions(scenario) {
  const options = scenario.options();
  for (const [index, series] of options.series.entries()) {
    const { data } = series;
    switch (scenario.type) {
      case 'line':
        series.data = data.map(value => value + 100);
        break;
      case 'bar':
      case 'HBar':
      case 'heatMap':
        series.data = data.map(value => value == null ? value : value * (index % 2 ? 0.8 : 0.6));
        break;
      case 'liquidFill':
        series.data = [0.32];
        break;
      case 'scatter':
        series.data = data.map(([x, y]) => [x, 74 - y]);
        break;
      case 'swimLane':
        series.data = data.map(([time, name, status]) => [time, name, status === '成功' ? '失败' : '成功']);
        break;
      case 'radar':
        series.data = data.map(item => ({ ...item, value: item.value.map(v => 100 - v) }));
        break;
      case 'sankey':
        series.links = series.links.map((link, i) => ({ ...link, value: link.value + i + 1 }));
        break;
      case 'flame':
        data.children[0].value = 40;
        data.children[1].value = 60;
        break;
      case 'treemap':
        for (const node of data) {
          for (const leaf of node.children) leaf.value = 30 - leaf.value;
        }
        break;
      case 'gauge':
      case 'funnel':
      case 'pie':
      case 'map':
      case 'wordcloud':
      case 'wordcloudShape':
        series.data = data.map((item, i) => ({ ...item, value: Math.round(item.value * 0.6) + i + 1 }));
        break;
      default:
        throw new Error('缺少数据更新场景 ' + scenario.type);
    }
  }
  return { ...options, animation: false };
}

export function prepareUpdate(scenario, chart) {
  if (scenario.graph) {
    const graph = scenario.graph();
    for (const element of graph) {
      if (element.position) element.position.x += 8;
    }
    const id = graph[0].data.id;
    const x = chart.network.getElementById(id).location.x;
    return {
      apply() {
        chart.network.removeAll();
        chart.network.add(graph);
      },
      verify() {
        scenario.verify(chart);
        if (chart.network.getElementById(id).location.x !== x + 8) throw new Error('拓扑节点位置未更新');
      },
    };
  }
  const next = replacementOptions(scenario);
  // Layout code adds internal IDs to nodes. Compare the data fields we changed.
  const payload = options => JSON.stringify(options.series.map(series => {
    const { data } = series;
    switch (scenario.type) {
      case 'wordcloud':
      case 'wordcloudShape':
        return data.map(item => [item.name, item.value]).sort((a, b) => a[0].localeCompare(b[0]));
      case 'flame': return data.children.map(node => node.value);
      case 'treemap': return data.map(node => node.children.map(leaf => leaf.value));
      case 'sankey': return series.links.map(link => link.value);
      default: return data.map(item => item?.value ?? item);
    }
  }));
  const expected = payload(next);
  if (payload(chart.getOption()) === expected) throw new Error('更新数据未变化');
  return {
    apply: () => chart.setOption(next, 'tvision'),
    verify() {
      if (payload(chart.getOption()) !== expected) throw new Error('图表数据未按预期更新');
      scenario.verify?.(chart);
    },
  };
}

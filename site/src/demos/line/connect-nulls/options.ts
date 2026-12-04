export function createOptions (connectNulls = false) {
  const start = 1587959414
  return {
    animation: true,
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: Array.from({ length: 36 }, (_, index) => start + index * 60)
    },
    yAxis: { type: 'value' },
    tooltip: { trigger: 'axis', show: true, axisPointer: { type: 'line' } },
    color: ['#8b3a62', '#7d9ec0'],
    dataZoom: [{ start: 0 }, { type: 'inside', show: false, resetText: '重置' }],
    legend: { show: true },
    series: [0, 1].map(seriesIndex => ({
      type: 'line',
      name: `系列 ${seriesIndex + 1}`,
      data: Array.from({ length: 36 }, (_, index) => (
        index >= 10 && index <= 13 ? null : 10 + 5 * Math.sin((index + seriesIndex * 3) / 5)
      )),
      smooth: true,
      sampling: true,
      lineStyle: { normal: { width: 1 } },
      areaStyle: { opacity: 0.3 },
      connectNulls,
      fullNulls: false
    }))
  }
}

export function createCases () {
  return [
    { title: '保留空数据断点', options: createOptions() },
    { title: '跨越空数据连接曲线', options: createOptions(true) }
  ]
}

function formatTimestamp (value) {
  const timestamp = Number(value)
  return Number.isFinite(timestamp) ? new Date(timestamp * 1000).toISOString().slice(0, 19).replace('T', ' ') + ' UTC' : value
}

function formatTooltip (params) {
  if (!params?.length) return ''

  const { axisValueLabel, titleFormatter } = params[0]
  const title = titleFormatter ? titleFormatter(axisValueLabel) : axisValueLabel
  const flag = titleFormatter ? 'titleFormatter: 已透传' : 'titleFormatter: undefined'
  const rows = params.map(({ seriesName, value }) => `<div>${seriesName}: ${value}</div>`).join('')
  return `<strong>${title}</strong><div>${flag}</div>${rows}`
}

export function createOptions (withTitleFormatter = false, withCustomFormatter = false) {
  const start = 1587959414
  return {
    animation: true,
    grid: { top: 28, bottom: 32, left: 55, right: 25 },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: Array.from({ length: 8 }, (_, index) => start + index * 60)
    },
    yAxis: [{ type: 'value', min: 0, max: 45 }],
    legend: { show: true },
    tooltip: {
      trigger: 'item',
      show: true,
      enterable: true,
      axisPointer: { type: 'cross', shadowStyle: { color: '#e5e5e5' } },
      ...(withTitleFormatter ? { titleFormatter: formatTimestamp } : {}),
      ...(withCustomFormatter ? { formatter: formatTooltip } : {})
    },
    series: [0, 1].map(seriesIndex => ({
      name: `系列 ${seriesIndex + 1}`,
      type: 'line',
      smooth: false,
      lineStyle: { width: 1 },
      data: Array.from({ length: 8 }, (_, index) => 30 + 8 * Math.sin((index + seriesIndex * 4) / 6))
    }))
  }
}

export function createCases () {
  return [
    { title: '默认内容 · 原始时间戳', options: createOptions() },
    { title: '默认内容 · 格式化标题', options: createOptions(true) },
    { title: '自定义内容 · 读取标题格式化函数', options: createOptions(true, true) },
    { title: '自定义内容 · 回退到原始标题', options: createOptions(false, true) }
  ]
}

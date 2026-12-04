export function createOptions () {
  return {
    animation: true,
    title: {
      show: true,
      text: '代码执行耗时分析'
    },
    series: [
      {
        name: '火焰图',
        type: 'flame',
        backgroundStyle: {
          show: true,
          startColor: '#FFF5E4',
          stopColor: '#fff'
        }
      }
    ],
    grid: {
      top: 0,
      bottom: 0,
      left: 0,
      right: 0
    }
  }
}

export async function loadOptions (signal, options = createOptions()) {
  if (!options.series) return options
  const series = Array.isArray(options.series) ? options.series : [options.series]
  if (series.every(item => item.data != null)) return options

  try {
    const response = await fetch('/data/flame-1.json', { signal })
    if (!response.ok || signal.aborted) return null

    const { data } = await response.json()
    if (!Array.isArray(data) || signal.aborted) return null

    const attachData = (series, index = 0) => {
      if (series.data == null && data[index]) series.data = data[index]
    }
    if (Array.isArray(options.series)) {
      options.series.forEach(attachData)
      options.series = options.series.filter(series => series.data)
    } else {
      attachData(options.series)
    }
    return options
  } catch (error) {
    if (!signal.aborted) console.error('Could not load flame chart data', error)
    return null
  }
}

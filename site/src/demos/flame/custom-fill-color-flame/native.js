import { Chart } from 'tvision-charts'
import { loadOptions } from './options'

// Usage: mountDemo(document.getElementById('container'))
export default function mountDemo (container, theme = 'tvision') {
  const controller = new AbortController()
  const chartElement = document.createElement('div')
  chartElement.className = 'tvision-demo__content'
  chartElement.style.height = '350px'
  container.appendChild(chartElement)

  let chart
  let options
  loadOptions(controller.signal).then(loaded => {
    if (controller.signal.aborted || !loaded) return
    options = loaded
    chart = new Chart('flame', chartElement)
    chart.setOption(options, theme)
  })

  return {
    setTheme (value) {
      theme = value
      chart?.setOption(options, theme)
    },
    destroy () {
      controller.abort()
      chart?.destroy()
      chartElement.remove()
    }
  }
}

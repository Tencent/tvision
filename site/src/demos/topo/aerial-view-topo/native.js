import { Chart } from 'tvision-charts'
import { createOptions, renderTopology } from './options'

// Usage: mountDemo(document.getElementById('container'))
export default function mountDemo (container, theme = 'tvision') {
  const chartElement = document.createElement('div')
  chartElement.className = 'tvision-demo__content'
  chartElement.style.height = '350px'
  chartElement.style.position = 'relative'
  container.appendChild(chartElement)

  const chart = new Chart('topo', chartElement)
  const options = createOptions()
  const setTheme = theme => {
    chart.setOption(options, theme)
    renderTopology(chart)
  }

  setTheme(theme)

  return {
    setTheme,
    destroy () {
      chart.destroy()
      chartElement.remove()
    }
  }
}

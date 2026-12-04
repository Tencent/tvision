import { Chart } from 'tvision-charts'
import { createOptions } from './options'

// Usage: mountDemo(document.getElementById('container'))
export default function mountDemo (container, theme = 'tvision') {
  const chartElement = document.createElement('div')
  chartElement.className = 'tvision-demo__content'
  chartElement.style.height = '350px'
  container.appendChild(chartElement)

  const chart = new Chart('liquidFill', chartElement)
  const options = createOptions()
  const setTheme = theme => chart.setOption(options, theme)

  setTheme(theme)

  return {
    setTheme,
    destroy () {
      chart.destroy()
      chartElement.remove()
    }
  }
}

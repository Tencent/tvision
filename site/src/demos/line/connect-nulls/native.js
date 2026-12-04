import { Chart } from 'tvision-charts'
import { createCases } from './options'

// Usage: mountDemo(document.getElementById('container'))
export default function mountDemo (container, theme = 'tvision') {
  const charts = createCases().map(({ title, options }) => {
    const section = document.createElement('section')
    const heading = document.createElement('h2')
    heading.textContent = title
    const chartElement = document.createElement('div')
    chartElement.className = 'tvision-demo__content'
    chartElement.style.height = '350px'
    section.append(heading, chartElement)
    container.appendChild(section)

    return { chart: new Chart('line', chartElement), section, options }
  })

  const setTheme = theme => {
    charts.forEach(({ chart, options }) => chart.setOption(options, theme))
  }
  setTheme(theme)

  return {
    setTheme,
    destroy () {
      charts.forEach(({ chart, section }) => {
        chart.destroy()
        section.remove()
      })
    }
  }
}

import { Chart } from 'tvision-charts'
import { createOptions } from './options'

// Usage: mountDemo(document.getElementById('container'))
export default function mountDemo (container, theme = 'tvision') {
  const button = document.createElement('button')
  button.type = 'button'
  button.textContent = '反转数据'
  button.setAttribute('aria-pressed', 'false')

  const chartElement = document.createElement('div')
  chartElement.className = 'tvision-demo__content'
  chartElement.style.height = '350px'
  container.append(button, chartElement)

  const chart = new Chart('line', chartElement)
  let reversed = false
  let options = createOptions()
  const render = () => chart.setOption(options, theme)
  const toggle = () => {
    reversed = !reversed
    button.setAttribute('aria-pressed', String(reversed))
    options = createOptions(reversed)
    render()
  }

  button.addEventListener('click', toggle)
  render()

  return {
    setTheme (value) {
      theme = value
      render()
    },
    destroy () {
      button.removeEventListener('click', toggle)
      chart.destroy()
      button.remove()
      chartElement.remove()
    }
  }
}

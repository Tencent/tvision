import { createElement } from 'react'
import { createRoot } from 'react-dom/client'
import ReactChart from 'tvision-charts-react'

export default function mountReactChart (container) {
  const root = createRoot(container)

  return {
    update (settings) {
      root.render(createElement(ReactChart, settings))
    },
    destroy () {
      root.unmount()
    }
  }
}

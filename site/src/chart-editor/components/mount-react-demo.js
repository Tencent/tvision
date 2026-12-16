import { createElement } from 'react'
import { createRoot } from 'react-dom/client'

export function mountReactDemo (Demo, container, theme) {
  const root = createRoot(container)
  const setTheme = theme => root.render(createElement(Demo, { theme }))

  setTheme(theme)

  return {
    setTheme,
    destroy: () => root.unmount()
  }
}

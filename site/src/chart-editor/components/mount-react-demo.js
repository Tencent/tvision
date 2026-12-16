import { createElement } from 'react'
import { createRoot } from 'react-dom/client'

export function mountReact (Component, container) {
  const root = createRoot(container)
  return {
    update: props => root.render(createElement(Component, props)),
    destroy: () => root.unmount()
  }
}

export function mountReactDemo (Demo, container, theme) {
  const { update, destroy } = mountReact(Demo, container)
  const setTheme = theme => update({ theme })
  setTheme(theme)
  return { setTheme, destroy }
}

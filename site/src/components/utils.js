// render shadow dom into light dom
export function patchShadowDomIntoDom (host) {
  if (!host) return
  // 将shadow dom patch 到组件中方便搜索, 前提是组件不能有 default slot
  function patchNode () {
    requestAnimationFrame(() => {
      if (!host || !host.shadowRoot || host.patchDom) return
      const slotElement = document.createElement('div')
      slotElement.setAttribute('slot', '__render_content__')
      slotElement.innerHTML = host.shadowRoot.innerHTML
      host.appendChild(slotElement)
    })
  }

  window.addEventListener('load', patchNode)

  return () => window.removeEventListener('load', patchNode)
}

export function getLang () {
  return /-en$/.test(location.pathname) ? 'en' : 'zh'
}

export function isEn () {
  return getLang() === 'en'
}

export function jumpLocation (url) {
  return isEn() ? `${url}-en` : url
}

export function isIntranet () {
  return location.hostname === 'woa.com' || location.hostname.endsWith('.woa.com')
}

// 监听暗黑模式
export function watchHtmlMode (callback = () => {}) {
  const targetNode = document.documentElement
  const config = { attributes: true }

  const observerCallback = (mutationsList) => {
    for (const mutation of mutationsList) {
      if (mutation.attributeName === 'theme-mode') {
        const themeMode = mutation.target.getAttribute('theme-mode') || 'light'
        if (themeMode) callback(themeMode)
      }
    }
  }

  const observer = new MutationObserver(observerCallback)
  observer.observe(targetNode, config)

  return observer
}

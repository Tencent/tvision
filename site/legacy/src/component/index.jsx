// eslint-disable-next-line no-use-before-define -- JSX uses the classic React runtime.
import React, { lazy, Suspense } from 'react'
import { createRoot } from 'react-dom/client'

const imports = import.meta.glob('./examples/*/*.jsx')
const key = new URLSearchParams(window.location.search).get('example') || 'gallery'
const load = key === 'gallery' ? () => import('./gallery/page.tsx') : imports[`./examples/${key}.jsx`]
const Example = load && lazy(load)

createRoot(document.getElementById('test')).render(
  <main>
    <a href="/tchart/demos/legacy">历史示例</a>
    <h1>{key === 'gallery' ? '兼容组件示例' : key}</h1>
    <div id="legacy-demo-messages" role="status" />
    <Suspense fallback={<p>正在加载示例…</p>}>
      {Example ? <Example /> : <p>找不到该示例。</p>}
    </Suspense>
  </main>
)

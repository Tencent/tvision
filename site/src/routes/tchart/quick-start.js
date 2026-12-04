export const QUICK_START_PATH = '/tchart/intro/quick-start'

export const quickStartFrameworks = [
  { value: 'native', label: '原生' },
  { value: 'vue3', label: 'Vue 3' },
  { value: 'react', label: 'React' }
]

export const quickStartDocInfo = {
  title: '快速开始',
  desc: 'TVision 桌面图表库，基于原生 JS 开发，并提供 Vue 3 和 React 封装。',
  spline: 'intro.png'
}

export function redirectQuickStart ({ query, hash }) {
  const { framework, ...rest } = query
  const value = framework === 'react' ? 'react' : ['vue', 'vue3'].includes(framework) ? 'vue3' : 'native'
  return { path: `${QUICK_START_PATH}/${value}`, query: rest, hash }
}

export const quickStartRoutes = quickStartFrameworks.map(({ value, label }) => ({
  path: `${QUICK_START_PATH}/${value}`,
  name: `quick-start-${value}`,
  component: () => import('@/pages/tchart/intro/quick-start.vue'),
  props: { framework: value },
  meta: {
    ...quickStartDocInfo,
    documentTitle: `快速开始 · ${label} - TVision`,
    quickStart: true
  }
}))

export default [
  {
    name: 'chart-demo-index',
    path: 'demos/:category?',
    component: () => import('@/pages/tchart/demos/index.vue'),
    props: true,
    meta: { documentTitle: '图表示例 - TVision' }
  },
  {
    name: 'chart-editor',
    path: 'editor/:category/:slug',
    component: () => import('@/chart-editor/editor/chart-editor.vue'),
    props: true,
    meta: { documentTitle: '图表示例 - TVision' }
  },
  {
    path: 'demos/:category/:slug',
    redirect: ({ params, query, hash }) => ({ name: 'chart-editor', params, query, hash })
  }
]

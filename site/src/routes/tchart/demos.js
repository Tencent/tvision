export default {
  name: 'chart-demo',
  path: 'demos/:category/:slug?',
  component: () => import('@/pages/tchart/demos/index.vue'),
  props: true,
  meta: { documentTitle: '图表示例 - TVision' }
}

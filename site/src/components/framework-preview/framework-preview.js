import { computed, defineAsyncComponent, defineComponent, h } from 'vue'
import { useRoute } from 'vue-router'

const previews = {
  native: defineAsyncComponent(() => import('./native-chart.vue')),
  vue: defineAsyncComponent(() => import('tvision-charts-vue-next')),
  react: defineAsyncComponent(() => import('./react-chart.vue'))
}

export default defineComponent({
  name: 'FrameworkChartPreview',
  inheritAttrs: false,
  setup (_, { attrs }) {
    const route = useRoute()
    const framework = computed(() => {
      const value = route.query.framework
      return route.path.startsWith('/tchart/chart/') && (value === 'native' || value === 'react' || value === 'vue')
        ? value
        : route.path.startsWith('/tchart/chart/') ? 'native' : 'vue'
    })
    return () => h(previews[framework.value], { ...attrs, key: framework.value })
  }
})

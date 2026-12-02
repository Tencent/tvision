import { defineComponent, h, inject, shallowRef, Transition, watchEffect } from 'vue'
import { useRoute } from 'vue-router'
import { normalizeFramework } from '@/utils/chart-framework'

const loaders = {
  native: () => import('./native-chart.vue'),
  vue: () => import('tvision-charts-vue-next'),
  react: () => import('./react-chart.vue')
}
const pending = new Map()
const previews = new Map()

export const activeChartFramework = Symbol('activeChartFramework')

export function loadChartPreview (framework) {
  if (!pending.has(framework)) {
    const load = loaders[framework]().then(({ default: component }) => {
      previews.set(framework, component)
    }).catch(error => {
      pending.delete(framework)
      throw error
    })
    pending.set(framework, load)
  }
  return pending.get(framework)
}

export default defineComponent({
  name: 'FrameworkChartPreview',
  inheritAttrs: false,
  setup (_, { attrs }) {
    const route = useRoute()
    const providedFramework = inject(activeChartFramework, null)
    const framework = providedFramework || shallowRef(null)

    if (!providedFramework) {
      watchEffect((onCleanup) => {
        const target = route.meta.chartFramework ? normalizeFramework(route.query.framework) : 'vue'
        let current = true
        onCleanup(() => { current = false })
        loadChartPreview(target).then(() => {
          if (current) framework.value = target
        }).catch(error => {
          if (current) console.error('Could not load chart preview', error)
        })
      })
    }

    return () => h(Transition, { name: 'chart-preview' }, {
      default: () => {
        const preview = previews.get(framework.value)
        return preview && h(preview, { ...attrs, key: framework.value, 'data-preview-framework': framework.value })
      }
    })
  }
})

<template>
  <div class="editor-chart">
    <TvisionCharts v-if="framework === 'vue'" class="editor-chart__render" v-bind="settings" />
    <div v-else ref="container" class="editor-chart__render" />
    <p v-if="error" role="alert">{{ error }}</p>
  </div>
</template>

<script setup>
/* global defineProps */
import { computed, ref, watch } from 'vue'
import TvisionCharts from 'tvision-charts-vue-next'
import { Chart } from 'tvision-charts'

const props = defineProps({
  framework: { type: String, required: true },
  chartType: { type: String, required: true },
  options: { type: Object, required: true },
  theme: { type: String, required: true }
})

const container = ref()
const error = ref('')
const settings = computed(() => ({
  chartType: props.chartType,
  options: props.options,
  theme: props.theme
}))

function mountNativeChart (element, type) {
  const chart = new Chart(type, element)
  return {
    update ({ options, theme }) {
      chart.setOption(options, theme)
    },
    destroy () {
      chart.destroy()
    }
  }
}

watch([container, () => props.framework, () => props.chartType], async ([element, framework, type], _, onCleanup) => {
  if (!element) return

  let mounted
  let stop
  let current = true
  onCleanup(() => {
    current = false
    stop?.()
    mounted?.destroy()
  })

  error.value = ''
  try {
    if (framework === 'react') {
      const { default: mount } = await import('./preview-react')
      if (!current) return
      mounted = mount(element)
    } else {
      mounted = mountNativeChart(element, type)
    }
    stop = watch(settings, value => {
      try {
        mounted.update(value)
        error.value = ''
      } catch {
        error.value = '图表无法渲染此配置。'
      }
    }, { immediate: true })
  } catch {
    if (current) error.value = '图表预览加载失败。'
  }
})
</script>

<style scoped>
.editor-chart {
  box-sizing: border-box;
  display: flex;
  min-height: 350px;
  flex-direction: column;
  padding: 12px;
}

.editor-chart__render {
  min-height: 350px;
  flex: 1;
}
</style>

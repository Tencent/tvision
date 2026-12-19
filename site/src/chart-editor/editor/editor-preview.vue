<template>
  <div class="editor-chart">
    <TvisionCharts v-if="framework === 'vue'" class="editor-chart__render" v-bind="settings" />
    <div v-else ref="container" class="editor-chart__render" />
    <p v-if="error" role="alert">{{ error }}</p>
  </div>
</template>

<script setup lang="ts">
/* global defineProps */
import { computed, ref, watch } from 'vue'
import TvisionCharts from 'tvision-charts-vue-next'
import { Chart } from 'tvision-charts'
import type { ChartOption } from 'tvision-charts/dist/types/export/options'
import type { ChartDemoReplay } from '../replay'

const props = defineProps<ChartDemoReplay & {
  framework: string
  chartType: string
  theme: string
}>()

const container = ref<HTMLElement>()
const error = ref('')

async function runDraw (chart: Chart) {
  if (!props.draw) return
  const current = settings.value
  error.value = ''
  try {
    await props.draw(chart)
  } catch {
    if (current === settings.value) error.value = '图表数据渲染失败。'
  }
}

const settings = computed(() => ({
  chartType: props.chartType,
  options: props.options,
  theme: props.theme,
  onChartReady: runDraw,
  onChartUpdated: runDraw
}))

function mountNativeChart (element: HTMLElement, type: string) {
  const chart = new Chart(type, element)
  return {
    update ({ options, theme }: typeof settings.value) {
      // 拓扑图通过 draw 添加数据，配置中可以没有 ChartOption 要求的 series。
      chart.setOption(options as ChartOption, theme)
      runDraw(chart)
    },
    destroy () {
      chart.destroy()
    }
  }
}

watch([container, () => props.framework, () => props.chartType], async ([element, framework, type], _, onCleanup) => {
  if (!element) return

  let mounted: ReturnType<typeof mountNativeChart> | undefined
  let stop: (() => void) | undefined
  let current = true
  onCleanup(() => {
    current = false
    stop?.()
    mounted?.destroy()
  })

  error.value = ''
  try {
    if (framework === 'react') {
      const [{ default: ReactChart }, { mountReact }] = await Promise.all([
        import('tvision-charts-react'),
        import('../components/mount-react-demo')
      ])
      if (!current) return
      mounted = mountReact(ReactChart, element)
    } else {
      mounted = mountNativeChart(element, type)
    }
    stop = watch(settings, value => {
      try {
        error.value = ''
        mounted?.update(value)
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
}

.editor-chart__render {
  min-height: 350px;
  flex: 1;
}
</style>

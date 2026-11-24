<template>
  <div ref="container" data-preview-framework="native" />
</template>

<script>
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { Chart } from 'tvision-charts'

export default {
  name: 'NativeChartPreview',
  props: {
    chartType: { type: String, required: true },
    options: { type: Object, required: true },
    theme: String,
    onChartReady: Function,
    onChartUpdated: Function,
    onChartDestroyed: Function
  },
  setup (props) {
    const container = ref()
    let chart
    let disposed = false
    let firstUpdate = true

    const render = () => {
      if (!container.value || disposed) return
      chart = new Chart(props.chartType, container.value)
      props.onChartReady?.(chart)
      update()
    }
    const update = () => {
      if (!chart) return
      chart.setOption(props.options, props.theme || '')
      if (!firstUpdate) props.onChartUpdated?.(chart)
      firstUpdate = false
    }
    const destroy = () => {
      if (!chart) return
      chart.destroy()
      chart = undefined
      firstUpdate = true
      props.onChartDestroyed?.()
    }

    onMounted(async () => {
      await nextTick()
      render()
    })
    onBeforeUnmount(() => { disposed = true; destroy() })
    watch(() => props.chartType, () => { destroy(); render() })
    watch([() => props.options, () => props.theme], update, { deep: true })
    return { container }
  }
}
</script>

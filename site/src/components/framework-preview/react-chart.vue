<template>
  <div ref="container" data-preview-framework="react" />
</template>

<script>
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import React from 'react'
import { createRoot } from 'react-dom/client'
import ReactChart from 'tvision-charts-react'

export default {
  name: 'ReactChartPreview',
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
    let root
    const render = () => {
      root?.render(React.createElement(ReactChart, {
        chartType: props.chartType,
        options: { ...props.options },
        theme: props.theme,
        onChartReady: props.onChartReady,
        onChartUpdated: props.onChartUpdated,
        onChartDestroyed: props.onChartDestroyed
      }))
    }
    onMounted(async () => {
      await nextTick()
      if (!container.value) return
      root = createRoot(container.value)
      render()
    })
    onBeforeUnmount(() => {
      root?.unmount()
      root = undefined
    })
    watch(() => [props.chartType, props.options, props.theme], render, { deep: true })
    return { container }
  }
}
</script>

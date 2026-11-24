<template>
  <div ref="container" data-preview-framework="react" />
</template>

<script>
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import React from 'react'
import ReactDOM from 'react-dom'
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
    let disposed = false
    const render = () => {
      if (container.value && !disposed) {
        ReactDOM.render(React.createElement(ReactChart, {
          chartType: props.chartType,
          options: { ...props.options },
          theme: props.theme,
          onChartReady: props.onChartReady,
          onChartUpdated: props.onChartUpdated,
          onChartDestroyed: props.onChartDestroyed
        }), container.value)
      }
    }
    onMounted(async () => {
      await nextTick()
      render()
    })
    onBeforeUnmount(() => {
      disposed = true
      if (container.value) ReactDOM.unmountComponentAtNode(container.value)
    })
    watch(() => [props.chartType, props.options, props.theme], render, { deep: true })
    return { container }
  }
}
</script>

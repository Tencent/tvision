<script setup>
/* global defineProps */
import TvisionCharts from 'tvision-charts-vue-next'
import { createOptions, draw } from './options'

defineProps({ theme: { type: String, default: 'tvision' } })

const options = createOptions()
</script>

<template>
  <TvisionCharts
    class="tvision-demo__content"
    style="height: 350px; position: relative"
    chart-type="topo"
    :options="options"
    :theme="theme"
    :onChartReady="draw"
    :onChartUpdated="draw"
  />
</template>

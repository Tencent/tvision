<script setup>
/* global defineProps */
import TvisionCharts from 'tvision-charts-vue-next'
import { createOptions } from './options'

defineProps({ theme: { type: String, default: 'tvision' } })

const options = createOptions()
</script>

<template>
  <TvisionCharts class="tvision-demo__content" style="height: 350px" chart-type="treemap" :options="options" :theme="theme" />
</template>

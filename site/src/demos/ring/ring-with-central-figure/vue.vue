<script setup>
/* global defineProps */
import { computed } from 'vue'
import TvisionCharts from 'tvision-charts-vue-next'
import { createOptions } from './options'

const props = defineProps({ theme: { type: String, default: 'tvision' } })

const options = computed(() => createOptions(props.theme))
</script>

<template>
  <TvisionCharts class="tvision-demo__content" style="height: 350px" chart-type="pie" :options="options" :theme="theme" />
</template>

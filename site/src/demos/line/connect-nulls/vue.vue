<script setup>
import TvisionCharts from 'tvision-charts-vue-next'
import { createCases } from './options'

defineProps({ theme: { type: String, default: 'tvision' } })

const cases = createCases()
</script>

<template>
  <section v-for="{ title, options } in cases" :key="title">
    <h2>{{ title }}</h2>
    <TvisionCharts class="tvision-demo__content" style="height: 350px" chart-type="line" :options="options" :theme="theme" />
  </section>
</template>

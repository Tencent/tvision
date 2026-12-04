<script setup>
import { computed, ref } from 'vue'
import TvisionCharts from 'tvision-charts-vue-next'
import { createOptions } from './options'

defineProps({ theme: { type: String, default: 'tvision' } })

const reversed = ref(false)
const options = computed(() => createOptions(reversed.value))
</script>

<template>
  <div>
    <button type="button" :aria-pressed="reversed" @click="reversed = !reversed">反转数据</button>
    <TvisionCharts class="tvision-demo__content" style="height: 350px" chart-type="line" :options="options" :theme="theme" />
  </div>
</template>

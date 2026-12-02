<script setup>
import { onBeforeUnmount, onMounted, shallowRef } from 'vue'
import TvisionCharts from 'tvision-charts-vue-next'
import { loadOptions } from './options'

defineProps({ theme: { type: String, default: 'tvision' } })

const options = shallowRef(null)
const controller = new AbortController()

onMounted(async () => {
  const loaded = await loadOptions(controller.signal)
  if (!controller.signal.aborted && loaded) options.value = loaded
})

onBeforeUnmount(() => controller.abort())
</script>

<template>
  <div style="height: 350px">
    <TvisionCharts class="tvision-demo__content" v-if="options" chart-type="flame" :options="options" :theme="theme" />
  </div>
</template>

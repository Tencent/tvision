<script setup lang="ts">
import { ref } from 'vue';

const options = ref({
                      title: {
                        text: '内容种草对用户行为影响力',
                        show: true
                      },
                      series: [
                        {
                          name: '内容种草对用户行为影响力',
                          type: 'liquidFill',
                          data: [0.6532]
                        }
                      ]
                    });
const theme = ref('tvision');
const chartType = ref('liquidFill');

</script>

<template>
  <tvision-charts  class="chart"
    :chartType="chartType"
    :options="options"
    :theme="theme"
    />
</template>

<style scoped>
.chart {
  width: 800px;
  height: 500px;
}
</style>
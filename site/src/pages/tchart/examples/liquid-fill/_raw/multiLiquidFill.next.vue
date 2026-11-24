<script setup lang="ts">
import { ref } from 'vue';

const options = ref({
                      title: {
                        text: 'CPU资源使用率',
                        show: true
                      },
                      series: [
                        {
                          name: 'CPU资源使用率',
                          type: 'liquidFill',
                          data: [
                            {
                              value: 0.85
                            },
                            {
                              value: 0.8
                            },
                            {
                              value: 0.73
                            }
                          ]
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
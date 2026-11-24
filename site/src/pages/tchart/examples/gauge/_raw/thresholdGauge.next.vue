<script setup lang="ts">
import { ref } from 'vue';

const options = ref({
                      title: {
                        text: '收入目标达成率',
                        show: true
                      },
                      series: [
                        {
                          name: '收入目标达成率',
                          type: 'gauge',
                          min: 0,
                          max: 150,
                          thresholds: [75],
                          axisLine: {
                            lineStyle: {
                              color: ['#2BA471', '#D54941']
                            }
                          },
                          detail: {
                            show: true,
                            unit: '%'
                          },
                          data: [
                            {
                              name: '收入目标达成率',
                              value: 16
                            }
                          ]
                        }
                      ]
                    });
const theme = ref('tvision');
const chartType = ref('gauge');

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
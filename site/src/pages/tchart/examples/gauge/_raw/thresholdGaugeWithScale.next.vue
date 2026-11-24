<script setup lang="ts">
import { ref } from 'vue';

const options = ref({
                      title: {
                        text: '财务年营业利润率',
                        show: true
                      },
                      series: [
                        {
                          name: '年营业利润率',
                          type: 'gauge',
                          min: 0,
                          max: 100,
                          thresholds: [25, 50, 75],
                          axisLine: {
                            lineStyle: {
                              color: ['#0052D9', '#2BA471', '#E37318', '#D54941']
                            }
                          },
                          axisLabel: {
                            show: true
                          },
                          detail: {
                            show: true,
                            unit: '%'
                          },
                          data: [
                            {
                              name: '年营业利润率',
                              value: 80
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
<script setup lang="ts">
import { ref } from 'vue';

const options = ref({
                      title: {
                        text: '用户激活数据',
                        show: true
                      },
                      xAxis: {
                        boundaryGap: false,
                        data: ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月']
                      },
                      yAxis: {
                        axisLabel: {
                          inside: false
                        }
                      },
                      series: [
                        {
                          name: '实际',
                          type: 'line',
                          data: [19888, 31333, 32333, 22222, 41111, 43333, 35666, 45555]
                        },
                        {
                          name: '预测',
                          type: 'line',
                          data: [16888, 21111, 21111, 25555, 66369, 68000, 72000, 95000],
                          lineStyle: {
                            type: 'dotted'
                          }
                        }
                      ]
                    });
const theme = ref('tvision');
const chartType = ref('line');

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
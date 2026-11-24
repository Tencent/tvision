<script setup lang="ts">
import { ref } from 'vue';

const options = ref({
                      title: {
                        text: '深圳一周内AQI指数变化',
                        show: true
                      },
                      xAxis: {
                        type: 'category',
                        boundaryGap: false,
                        data: ['周一', '周二', '周三', '周四', '周五', '周六', '周日']
                      },
                      yAxis: {
                        axisLabel: {
                          inside: false
                        }
                      },
                      series: [
                        {
                          name: 'AQI指数',
                          type: 'line',
                          data: [62, 86, 138, 116, 97, 103, 67],
                          yAxisIndex: 0
                        }
                      ],
                      markLine: {
                        lineStyle: {
                          width: 2,
                          type: 'dashed',
                          opacity: 0.5
                        },
                        data: [
                          {
                            type: 'max',
                            name: '最大值',
                            yAxisIndex: 0
                          }
                        ],
                        precision: 3,
                        label: {}
                      }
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
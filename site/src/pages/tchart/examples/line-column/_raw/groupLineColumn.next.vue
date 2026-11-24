<script setup lang="ts">
import { ref } from 'vue';

const options = ref({
                      title: {
                        text: '某地两大产业发展情况',
                        show: true
                      },
                      xAxis: {
                        type: 'category',
                        data: ['一月', '二月', '三月', '四月', '五月', '六月', '七月', '八月', '九月']
                      },
                      yAxis: [
                        {
                          title: {
                            show: true,
                            text: '累计值（亿元）'
                          },
                          type: 'value'
                        },
                        {
                          title: {
                            show: true,
                            text: 'GDP增长',
                            textStyle: {
                              align: 'right'
                            }
                          },
                          type: 'value',
                          axisLabel: {
                            formatter: (value) => `${value}%`
                          }
                        }
                      ],
                      series: [
                        {
                          name: '第一产业累计值',
                          type: 'bar',
                          data: [11, 15, 12, 26, 28, 85, 180, 195, 56],
                          yAxisIndex: 0
                        },
                        {
                          name: '第二产业累计值',
                          type: 'bar',
                          data: [12, 14, 11, 28, 29, 86, 160, 190, 60],
                          yAxisIndex: 0
                        },
                        {
                          name: 'GDP增长',
                          type: 'line',
                          data: [6, 7, 10, 16, 17, 42, 80, 96, 23],
                          yAxisIndex: 1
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
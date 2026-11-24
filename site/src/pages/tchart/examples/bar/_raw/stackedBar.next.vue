<script setup lang="ts">
import { ref } from 'vue';

const options = ref({
                      title: {
                        text: '不同终端订单量',
                        show: true
                      },
                      xAxis: [
                        {
                          type: 'value',
                          axisLine: {
                            show: false
                          },
                          axisLabel: {
                            show: true,
                            formatter: (value) => `${value}M`
                          },
                          axisTick: {
                            show: false
                          },
                          splitLine: {
                            show: true
                          }
                        }
                      ],
                      yAxis: {
                        type: 'category',
                        axisLine: {
                          show: true
                        },
                        axisTick: {
                          show: true
                        },
                        splitLine: {
                          show: false
                        },
                        data: ['3月10日', '3月3日', '2月24日', '2月17日', '2月10日', '2月3日']
                      },
                      series: [
                        {
                          name: '微信公众号',
                          type: 'bar',
                          data: [2.4, 2.6, 2.4, 2.8, 3.1, 3.5],
                          stack: 'a',
                          itemStyle: {
                            barBorderWidth: 0.5,
                            barBorderColor: '#fff'
                          }
                        },
                        {
                          name: 'iOS APP',
                          type: 'bar',
                          data: [1.6, 1.8, 2, 2.5, 2.3, 2.4],
                          stack: 'a',
                          itemStyle: {
                            barBorderWidth: 0.5,
                            barBorderColor: '#fff'
                          }
                        },
                        {
                          name: 'Andriod',
                          type: 'bar',
                          data: [1.2, 1.5, 1.4, 1.6, 1.8, 1.9],
                          stack: 'a',
                          itemStyle: {
                            barBorderWidth: 0.5,
                            barBorderColor: '#fff'
                          }
                        }
                      ]
                    });
const theme = ref('tvision');
const chartType = ref('bar');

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
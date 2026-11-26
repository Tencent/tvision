<script setup lang="ts">
import { ref } from 'vue';

const options = ref({
                      title: {
                        text: '任务耗时构成',
                        show: true
                      },
                      tooltip: {
                        formatter: (params) => {
                                    if (!params[1]) {
                                        return '';
                                    }
                                    const tar = params[1];
                                    return [
                                        tar.marker,
                                        `<span style="vertical-align:middle;">${tar.name}</span>`,
                                        `<span style="margin-left: 16px;vertical-align:middle;font-weight:700;">${tar.value}ms</span>`,
                                    ].join('');
                                }
                      },
                      yAxis: {
                        type: 'category',
                        data: ['函数1', '函数2', '函数3', '函数3', '函数5', '函数6', '总耗时'],
                        axisLine: {
                          show: true
                        },
                        axisLabel: {
                          color: 'rgba(0, 0, 0, 0.6)'
                        },
                        axisTick: {
                          show: true
                        },
                        splitLine: {
                          show: false
                        },
                        inverse: true
                      },
                      xAxis: [
                        {
                          type: 'value',
                          axisLine: {
                            show: false
                          },
                          axisLabel: {
                            show: true,
                            color: 'rgba(0, 0, 0, 0.4)'
                          },
                          axisTick: {
                            show: false
                          },
                          splitLine: {
                            show: true
                          }
                        }
                      ],
                      legend: {
                        show: false
                      },
                      series: [
                        {
                          name: '辅助',
                          type: 'bar',
                          stack: 'a',
                          barWidth: '60%',
                          itemStyle: {
                            color: 'rgba(0,0,0,0)'
                          },
                          data: [0, 200, 300, 1200, 1400, 1700, 0]
                        },
                        {
                          name: '耗时',
                          type: 'bar',
                          stack: 'a',
                          barWidth: '60%',
                          showBackground: true,
                          backgroundStyle: {
                            color: 'rgba(180, 180, 180, 0.2)',
                            interval: true
                          },
                          itemStyle: {
                            barBorderColor: '#ffff',
                            color: ['#0052D9', '#029CD4', '#2BA471', '#F5BA18', '#E37318', '#D54941', '#E851B3']
                          },
                          label: {
                            formatter: (value) => `${value}ms`
                          },
                          data: [200, 100, 900, 200, 300, 1200, 2900]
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
<script setup lang="ts">
import { ref } from 'vue';

const options = ref({
                      title: {
                        text: '世界石油年产量前十国家',
                        show: true
                      },
                      xAxis: [
                        {
                          type: 'value',
                          axisLine: {
                            show: false
                          },
                          axisLabel: {
                            show: true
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
                        axisLabel: {},
                        axisTick: {
                          show: true
                        },
                        splitLine: {
                          show: false
                        },
                        data: ['科威特', '巴西', '加拿大', '伊朗', '伊拉克', '中国', '阿联酋', '沙特阿拉伯', '俄罗斯', '美国']
                      },
                      series: [
                        {
                          name: '石油年产量',
                          type: 'bar',
                          data: [141, 152.8, 163.8, 170.2, 181, 230.2, 237.9, 533.6, 556.1, 726.7]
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
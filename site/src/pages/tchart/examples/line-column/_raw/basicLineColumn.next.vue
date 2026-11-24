<script setup lang="ts">
import { ref } from 'vue';

const options = ref({
                      title: {
                        text: '深圳地铁各条线路客运量',
                        show: true
                      },
                      xAxis: {
                        type: 'category',
                        data: ['1号线', '2号线', '3号线', '5号线', '7号线', '9号线', '11号线']
                      },
                      yAxis: [
                        {
                          title: {
                            show: true,
                            text: '总客运量（万人次）'
                          },
                          type: 'value'
                        },
                        {
                          title: {
                            show: true,
                            text: '日均客流（万人）',
                            textStyle: {
                              align: 'right'
                            }
                          },
                          type: 'value'
                        }
                      ],
                      series: [
                        {
                          name: '总客运量',
                          type: 'bar',
                          data: [45623.8, 20055.6, 30246.3, 35601.3, 18679.6, 14523.6, 16752.4],
                          yAxisIndex: 0
                        },
                        {
                          name: '日均客流',
                          type: 'line',
                          data: [125.3, 63.2, 86.4, 91.5, 52.6, 33.4, 43.9],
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
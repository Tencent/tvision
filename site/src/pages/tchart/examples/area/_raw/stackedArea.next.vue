<script setup lang="ts">
import { ref } from 'vue';

const options = ref({
                      title: {
                        text: '个人收入统计',
                        show: true
                      },
                      xAxis: {
                        type: 'category',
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
                          name: '工资收入',
                          type: 'line',
                          areaStyle: {},
                          data: [3500, 3800, 4100, 3200, 10600, 15300, 20000, 22000],
                          stack: 'a'
                        },
                        {
                          name: '兼职收入',
                          type: 'line',
                          areaStyle: {},
                          data: [2100, 2600, 1600, 2300, 1800, 1500, 1700, 3000],
                          stack: 'a'
                        },
                        {
                          name: '理财收入',
                          type: 'line',
                          areaStyle: {},
                          data: [1007, 1260, 1630, 1302, 1402, 1203, 1600, 2000],
                          stack: 'a'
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
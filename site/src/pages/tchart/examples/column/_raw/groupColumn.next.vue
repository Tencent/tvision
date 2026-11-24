<script setup lang="ts">
import { ref } from 'vue';

const options = ref({
                      title: {
                        text: '全国卫生支出重点三项历年变化',
                        show: true
                      },
                      xAxis: {
                        data: ['2018', '2019', '2020', '2021', '2022']
                      },
                      yAxis: {
                        type: 'value',
                        axisLabel: {
                          formatter: (value) => `${value}亿`
                        }
                      },
                      series: [
                        {
                          name: '基层医疗卫生机构',
                          type: 'bar',
                          barWidth: '60%',
                          data: [1366, 1520, 1630, 1523, 1456]
                        },
                        {
                          name: '公共卫生',
                          type: 'bar',
                          barWidth: '60%',
                          data: [2323, 2156, 3798, 3512, 3216]
                        },
                        {
                          name: '公立医院',
                          type: 'bar',
                          barWidth: '60%',
                          data: [2165, 3673, 2846, 2514, 2413]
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
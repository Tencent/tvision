<script setup lang="ts">
import { ref } from 'vue';

const options = ref({
                      title: {
                        text: '历年春节电影档观影人次走势',
                        show: true
                      },
                      xAxis: {
                        type: 'category',
                        boundaryGap: false,
                        data: ['2011', '2012', '2013', '2014', '2015', '2016', '2017', '2018', '2019', '2020', '2021', '2022']
                      },
                      yAxis: [
                        {
                          type: 'value',
                          axisLabel: {
                            inside: false,
                            formatter: (value) => `${value}亿`
                          }
                        }
                      ],
                      legend: {
                        show: false
                      },
                      series: [
                        {
                          name: '人次',
                          type: 'line',
                          step: 'end',
                          areaStyle: {},
                          data: [1.25, 1.32, 1.41, 1.48, 1.51, 1.56, 1.59, 1.86, 2.13, 2.19, 2.27, 2.31]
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
<script setup lang="ts">
import { ref } from 'vue';

const options = ref({
                      title: {
                        text: '近12年某国人口趋势',
                        show: true
                      },
                      xAxis: {
                        boundaryGap: false,
                        data: ['2011', '2012', '2013', '2014', '2015', '2016', '2017', '2018', '2019', '2020', '2021', '2022'],
                        axisLabel: {
                          formatter: (value) => `${value}年`
                        }
                      },
                      yAxis: {
                        type: 'value',
                        axisLabel: {
                          formatter: (value) => `${value}万`
                        }
                      },
                      series: [
                        {
                          name: '人口',
                          type: 'line',
                          data: [111899, 136851, 126987, 147553, 167462, 151271, 158411, 140124, 120987, 141260, 121175, 111271]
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
<script setup lang="ts">
import { ref } from 'vue';

const options = ref({
                      title: {
                        text: '中国人口出生情况走势图',
                        show: true
                      },
                      xAxis: {
                        type: 'category',
                        boundaryGap: false,
                        data: ['1950', '1960', '1970', '1980', '1990', '2000', '2010', '2020']
                      },
                      yAxis: {
                        axisLabel: {
                          inside: false,
                          formatter: function formatter(value) {
                                        return value ? `${value}亿` : value;
                                    }
                        }
                      },
                      series: [
                        {
                          data: [1395, 1685, 2125, 2645, 3210, 3715, 4158, 4566],
                          type: 'line',
                          name: '出生人口',
                          areaStyle: {}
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
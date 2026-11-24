<script setup lang="ts">
import { ref } from 'vue';

const options = ref({
                      title: {
                        text: '某游戏app未成年用户使用总时长趋势',
                        show: true
                      },
                      xAxis: {
                        type: 'category',
                        boundaryGap: false,
                        data: ['2022-11', '2022-12', '2023-01', '2023-02', '2023-03', '2023-04']
                      },
                      yAxis: {
                        axisLabel: {
                          inside: false
                        }
                      },
                      series: [
                        {
                          data: [15.3, 16.4, 17.2, 18.6, 18.3, 18.5],
                          type: 'line',
                          name: '时长',
                          smooth: true,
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
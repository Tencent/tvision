<script setup lang="ts">
import { ref } from 'vue';

const options = ref({
                      xAxis: {
                        type: 'category',
                        boundaryGap: false,
                        data: ['2017', '2018', '2019', '2020', '2021', '2022']
                      },
                      yAxis: {
                        axisLabel: {
                          inside: false
                        }
                      },
                      title: {
                        show: true,
                        text: '2017-2022机器人、传感器市场规模'
                      },
                      series: [
                        {
                          data: [448, 532, 942, 813, 921, 1122],
                          type: 'line',
                          name: '机器人',
                          areaStyle: {}
                        },
                        {
                          data: [428, 898, 862, 1103, 997, 1022],
                          type: 'line',
                          name: '传感器',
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
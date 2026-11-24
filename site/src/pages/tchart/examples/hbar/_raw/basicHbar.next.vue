<script setup lang="ts">
import { ref } from 'vue';

const options = ref({
                      title: {
                        text: '磁盘使用',
                        show: true
                      },
                      xAxis: {
                        type: 'value',
                        unit: 'GB'
                      },
                      yAxis: {
                        type: 'category',
                        data: ['C盘', 'D盘', 'E盘']
                      },
                      series: [
                        {
                          name: 'C盘',
                          names: ['A'],
                          type: 'HBar',
                          data: [143],
                          maxData: [180]
                        },
                        {
                          name: 'D盘',
                          names: ['B'],
                          type: 'HBar',
                          data: [520],
                          maxData: [680]
                        },
                        {
                          name: 'E盘',
                          names: ['C'],
                          type: 'HBar',
                          data: [160],
                          maxData: [450]
                        }
                      ]
                    });
const theme = ref('tvision');
const chartType = ref('HBar');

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
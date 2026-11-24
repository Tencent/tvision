<script setup lang="ts">
import { ref } from 'vue';

const options = ref({
                      title: {
                        text: '深圳地铁单日人流量分布',
                        show: true
                      },
                      dataZoom: [
                        {start: 0},
                        {
                          type: 'inside'
                        }
                      ],
                      xAxis: {
                        type: 'category',
                        boundaryGap: false,
                        data: ['06:00', '08:00', '10:00', '12:00', '14:00', '16:00', '18:00', '20:00', '22:00']
                      },
                      yAxis: {},
                      series: [
                        {
                          name: '人流量',
                          type: 'line',
                          showType: ['line'],
                          data: [250, 500, 412, 310, 225, 203, 574, 412, 213]
                        }
                      ],
                      markArea: {
                        data: [
                          {
                            data: [
                              {
                                itemStyle: {
                                  color: 'red',
                                  opacity: 0.1
                                },
                                xAxis: '06:00'
                              },
                              {
                                xAxis: '10:00'
                              }
                            ]
                          },
                          {
                            data: [
                              {
                                itemStyle: {
                                  color: 'red',
                                  opacity: 0.1
                                },
                                xAxis: '16:00'
                              },
                              {
                                xAxis: '20:00'
                              }
                            ]
                          }
                        ]
                      }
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
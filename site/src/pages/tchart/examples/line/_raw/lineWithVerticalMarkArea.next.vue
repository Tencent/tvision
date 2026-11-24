<script setup lang="ts">
import { ref } from 'vue';

const options = ref({
                      title: {
                        text: '内存使用率',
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
                        data: ['0:00', '2:00', '4:00', '6:00', '8:00', '10:00', '12:00', '14:00']
                      },
                      yAxis: {
                        type: 'value',
                        axisLabel: {
                          formatter: (value) => `${value}%`
                        }
                      },
                      series: [
                        {
                          name: '服务器1',
                          type: 'line',
                          showType: ['line'],
                          data: [40, 26, 71, 43, 38, 32, 92, 35]
                        },
                        {
                          name: '服务器2',
                          type: 'line',
                          showType: ['line'],
                          data: [30, 12, 51, 88, 80, 52, 42, 55]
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
                                yAxis: 80
                              },
                              {}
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
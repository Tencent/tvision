<script setup lang="ts">
import { ref } from 'vue';

const options = ref({
                      title: {
                        text: '迈阿密热火队首发的两名篮球选手',
                        show: true
                      },
                      radar: {
                        indicator: [
                          {
                            name: '得分',
                            max: 20
                          },
                          {
                            name: '篮板',
                            max: 10
                          },
                          {
                            name: '助攻',
                            max: 2
                          },
                          {
                            name: '抢断',
                            max: 1.5
                          },
                          {
                            name: '封盖',
                            max: 1
                          }
                        ]
                      },
                      series: [
                        {
                          name: '迈阿密热火队首发的两名篮球选手',
                          type: 'radar',
                          data: [
                            {
                              value: [17.2, 7.9, 1.6, 0.8, 0.8],
                              name: 'Chris Bosh',
                              areaStyle: {
                                color: '#0052d9',
                                opacity: 0.15
                              }
                            },
                            {
                              value: [5.3, 2.5, 1.2, 1.3, 0.6],
                              name: 'Shane Battier',
                              areaStyle: {
                                color: '#029CD4',
                                opacity: 0.15
                              }
                            }
                          ]
                        }
                      ]
                    });
const theme = ref('tvision');
const chartType = ref('radar');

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
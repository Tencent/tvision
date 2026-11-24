<script setup lang="ts">
import { ref } from 'vue';

const options = ref({
                      title: {
                        text: '服务器CPU占用率',
                        show: true
                      },
                      series: [
                        {
                          name: '占用率',
                          type: 'liquidFill',
                          data: [
                            {
                              value: 0.2,
                              itemStyle: {
                                normal: {
                                  color: '#2BA471'
                                }
                              }
                            }
                          ],
                          outline: {
                            show: true,
                            itemStyle: {
                              borderColor: '#2BA471'
                            }
                          }
                        }
                      ]
                    });
const theme = ref('tvision');
const chartType = ref('liquidFill');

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
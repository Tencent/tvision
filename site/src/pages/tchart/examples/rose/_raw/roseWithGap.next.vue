<script setup lang="ts">
import { ref } from 'vue';

const options = ref({
                      title: {
                        text: '各浏览器用户使用情况占比',
                        show: true
                      },
                      series: [
                        {
                          name: '各浏览器用户使用情况占比',
                          type: 'pie',
                          roseType: 'area',
                          radius: [0, '90%'],
                          itemStyle: {
                            borderWidth: 1,
                            borderColor: '#fff'
                          },
                          data: [
                            {
                              name: 'IE',
                              value: 26
                            },
                            {
                              name: 'Chrome',
                              value: 22
                            },
                            {
                              name: 'Firefox',
                              value: 15
                            },
                            {
                              name: 'Safari',
                              value: 14
                            },
                            {
                              name: 'Opera',
                              value: 13
                            },
                            {
                              name: 'others',
                              value: 10
                            }
                          ]
                        }
                      ]
                    });
const theme = ref('tvision');
const chartType = ref('pie');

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
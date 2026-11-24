<script setup lang="ts">
import { ref } from 'vue';

const options = ref({
                      title: {
                        text: '2021我国粮食产量细分结构对比',
                        show: true
                      },
                      series: [
                        {
                          name: '2021我国粮食产量细分结构对比',
                          type: 'pie',
                          radius: [0, '90%'],
                          itemStyle: {
                            borderWidth: 1,
                            borderColor: '#fff'
                          },
                          data: [
                            {
                              name: '玉米',
                              value: 42.53
                            },
                            {
                              name: '稻谷',
                              value: 29.68
                            },
                            {
                              name: '小麦',
                              value: 20.39
                            },
                            {
                              name: '薯类',
                              value: 4.52
                            },
                            {
                              name: '豆类',
                              value: 2.88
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
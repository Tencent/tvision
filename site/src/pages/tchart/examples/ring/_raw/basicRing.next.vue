<script setup lang="ts">
import { ref } from 'vue';

const options = ref({
                      title: {
                        text: '垃圾分类占比',
                        show: true
                      },
                      series: [
                        {
                          name: '垃圾分类占比',
                          type: 'pie',
                          radius: ['70%', '90%'],
                          data: [
                            {
                              name: '纸类',
                              value: 34
                            },
                            {
                              name: '塑料',
                              value: 21
                            },
                            {
                              name: '包装盒',
                              value: 17
                            },
                            {
                              name: '织物',
                              value: 15
                            },
                            {
                              name: '金属',
                              value: 8
                            },
                            {
                              name: '书本',
                              value: 5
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
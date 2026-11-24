<script setup lang="ts">
import { ref } from 'vue';

const options = ref({
                      title: {
                        text: '不同大学的综合水平',
                        show: true
                      },
                      radar: {
                        indicator: [
                          {
                            name: '科研成果',
                            max: 100
                          },
                          {
                            name: '师资力量',
                            max: 100
                          },
                          {
                            name: '社会评价',
                            max: 100
                          },
                          {
                            name: '地理位置',
                            max: 100
                          },
                          {
                            name: '学生规模',
                            max: 100
                          },
                          {
                            name: '就业水平',
                            max: 100
                          }
                        ]
                      },
                      series: [
                        {
                          name: '不同大学的综合水平',
                          type: 'radar',
                          data: [
                            {
                              value: [96, 100, 95, 76, 100, 66],
                              name: 'A大学'
                            },
                            {
                              value: [93, 86, 72, 66, 59, 89],
                              name: 'B大学'
                            },
                            {
                              value: [65, 69, 64, 73, 69, 63],
                              name: 'C大学'
                            },
                            {
                              value: [62, 54, 63, 71, 65, 82],
                              name: 'D大学'
                            },
                            {
                              value: [70, 66, 70, 90, 82, 64],
                              name: 'E大学'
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
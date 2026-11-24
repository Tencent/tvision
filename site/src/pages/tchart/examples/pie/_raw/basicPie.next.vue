<script setup lang="ts">
import { ref } from 'vue';

const options = ref({
                      title: {
                        text: '中国茶叶产量结构占比情况（单位：%）',
                        show: true
                      },
                      series: [
                        {
                          name: '中国茶叶产量结构占比情况（单位：%）',
                          type: 'pie',
                          radius: [0, '90%'],
                          data: [
                            {
                              name: '绿茶',
                              value: 62.18
                            },
                            {
                              name: '黑茶',
                              value: 14.3
                            },
                            {
                              name: '红茶',
                              value: 11.6
                            },
                            {
                              name: '乌龙茶',
                              value: 9.45
                            },
                            {
                              name: '白茶',
                              value: 1.82
                            },
                            {
                              name: '黄茶',
                              value: 0.56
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
<script setup lang="ts">
import { ref } from 'vue';

const options = ref({
                      title: {
                        text: '互联网大厂求职分析',
                        show: true
                      },
                      radar: {
                        shape: 'circle',
                        indicator: [
                          {
                            name: '推荐度',
                            max: 100
                          },
                          {
                            name: '面试难度',
                            max: 100
                          },
                          {
                            name: '前景看好',
                            max: 100
                          },
                          {
                            name: 'CEO/董事长认可度',
                            max: 100
                          }
                        ]
                      },
                      series: [
                        {
                          name: '互联网大厂求职分析',
                          type: 'radar',
                          data: [
                            {
                              value: [100, 100, 100, 100],
                              name: '腾讯'
                            },
                            {
                              value: [30, 100, 30, 65],
                              name: '百度'
                            },
                            {
                              value: [85, 30, 55, 80],
                              name: '阿里巴巴'
                            },
                            {
                              value: [92, 92, 92, 92],
                              name: '整体水平'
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
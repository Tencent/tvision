<script setup lang="ts">
import { ref } from 'vue';

const options = ref({
                      title: {
                        text: 'HR招聘数据分析',
                        show: true
                      },
                      series: [
                        {
                          name: 'HR招聘数据分析',
                          type: 'funnel',
                          min: 0,
                          max: 68,
                          data: [
                            {
                              name: '简历数量',
                              value: 68
                            },
                            {
                              name: '建立筛选',
                              value: 62
                            },
                            {
                              name: '初试人数',
                              value: 36
                            },
                            {
                              name: '复试人数',
                              value: 33
                            },
                            {
                              name: '录用人数',
                              value: 23
                            },
                            {
                              name: '入职人数',
                              value: 18
                            }
                          ]
                        }
                      ]
                    });
const theme = ref('tvision');
const chartType = ref('funnel');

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
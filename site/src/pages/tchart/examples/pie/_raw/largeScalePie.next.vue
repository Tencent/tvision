<script setup lang="ts">
import { ref } from 'vue';

const options = ref({
                      title: {
                        text: '产品使用统计',
                        show: true
                      },
                      series: [
                        {
                          name: '1-11月各企业汽车销量占比',
                          type: 'pie',
                          radius: [0, '90%'],
                          autoMerge: true,
                          data: [
                            {
                              name: '产品A',
                              value: 88
                            },
                            {
                              name: '产品E',
                              value: 88
                            },
                            {
                              name: '产品C',
                              value: 81
                            },
                            {
                              name: '产品L',
                              value: 80
                            },
                            {
                              name: '产品R',
                              value: 72
                            },
                            {
                              name: '产品K',
                              value: 71
                            },
                            {
                              name: '产品H',
                              value: 60
                            },
                            {
                              name: '产品I',
                              value: 59
                            },
                            {
                              name: '产品P',
                              value: 52
                            },
                            {
                              name: '产品Q',
                              value: 51
                            },
                            {
                              name: '产品S',
                              value: 42
                            },
                            {
                              name: '产品M',
                              value: 39
                            },
                            {
                              name: '产品T',
                              value: 29
                            },
                            {
                              name: '产品O',
                              value: 26
                            },
                            {
                              name: '产品F',
                              value: 22
                            },
                            {
                              name: '产品J',
                              value: 19
                            },
                            {
                              name: '产品G',
                              value: 14
                            },
                            {
                              name: '产品B',
                              value: 11
                            },
                            {
                              name: '产品D',
                              value: 8
                            },
                            {
                              name: '产品N',
                              value: 4
                            }
                          ],
                          label: {
                            show: true
                          },
                          labelLine: {
                            normal: {
                              show: true
                            }
                          }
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
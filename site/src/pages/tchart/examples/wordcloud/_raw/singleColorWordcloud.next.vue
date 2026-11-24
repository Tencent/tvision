<script setup lang="ts">
import { ref } from 'vue';

const options = ref({
                      title: {
                        text: '全国各省份近一年发生地震频次',
                        show: true
                      },
                      series: [
                        {
                          name: '词云',
                          type: 'wordcloud',
                          openSingleColor: true,
                          data: [
                            {
                              name: '新疆',
                              value: 98
                            },
                            {
                              name: '四川',
                              value: 85
                            },
                            {
                              name: '西藏',
                              value: 83
                            },
                            {
                              name: '台湾',
                              value: 76
                            },
                            {
                              name: '青海',
                              value: 71
                            },
                            {
                              name: '内蒙古',
                              value: 65
                            },
                            {
                              name: '云南',
                              value: 62
                            },
                            {
                              name: '吉林',
                              value: 52
                            },
                            {
                              name: '广东',
                              value: 43
                            },
                            {
                              name: '重庆',
                              value: 41
                            },
                            {
                              name: '黑龙江',
                              value: 32
                            },
                            {
                              name: '广西',
                              value: 21
                            },
                            {
                              name: '河北',
                              value: 19
                            },
                            {
                              name: '甘肃',
                              value: 18
                            },
                            {
                              name: '辽宁',
                              value: 17
                            },
                            {
                              name: '江苏',
                              value: 16
                            },
                            {
                              name: '湖北',
                              value: 15
                            },
                            {
                              name: '陕西',
                              value: 14
                            },
                            {
                              name: '河南',
                              value: 131
                            },
                            {
                              name: '安徽',
                              value: 12
                            },
                            {
                              name: '山东',
                              value: 11
                            },
                            {
                              name: '江西',
                              value: 10
                            },
                            {
                              name: '宁夏',
                              value: 9
                            },
                            {
                              name: '山西',
                              value: 8
                            }
                          ]
                        }
                      ]
                    });
const theme = ref('tvision');
const chartType = ref('wordcloud');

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
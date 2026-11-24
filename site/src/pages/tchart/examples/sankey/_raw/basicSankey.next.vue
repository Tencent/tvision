<script setup lang="ts">
import { ref } from 'vue';

const options = ref({
                      title: {
                        text: '智能手机用户画像',
                        show: true
                      },
                      legend: {
                        show: false
                      },
                      series: [
                        {
                          type: 'sankey',
                          layout: 'none',
                          emphasis: {
                            focus: 'adjacency'
                          },
                          data: [
                            {
                              name: '男'
                            },
                            {
                              name: '女'
                            },
                            {
                              name: '华为'
                            },
                            {
                              name: '苹果'
                            },
                            {
                              name: '小米'
                            },
                            {
                              name: 'oppo'
                            },
                            {
                              name: 'vivo'
                            },
                            {
                              name: '其他'
                            },
                            {
                              name: '18岁以下'
                            },
                            {
                              name: '18-24岁'
                            },
                            {
                              name: '25-34岁'
                            },
                            {
                              name: '35-44岁'
                            },
                            {
                              name: '45岁以上'
                            }
                          ],
                          links: [
                            {
                              source: '华为',
                              target: '18岁以下',
                              value: 86
                            },
                            {
                              source: '华为',
                              target: '18-24岁',
                              value: 67
                            },
                            {
                              source: '华为',
                              target: '25-34岁',
                              value: 63
                            },
                            {
                              source: '华为',
                              target: '35-44岁',
                              value: 83
                            },
                            {
                              source: '华为',
                              target: '45岁以上',
                              value: 90
                            },
                            {
                              source: '男',
                              target: '华为',
                              value: 153
                            },
                            {
                              source: '女',
                              target: '华为',
                              value: 236
                            },
                            {
                              source: '苹果',
                              target: '18岁以下',
                              value: 53
                            },
                            {
                              source: '苹果',
                              target: '18-24岁',
                              value: 99
                            },
                            {
                              source: '苹果',
                              target: '25-34岁',
                              value: 102
                            },
                            {
                              source: '苹果',
                              target: '35-44岁',
                              value: 65
                            },
                            {
                              source: '苹果',
                              target: '45岁以上',
                              value: 30
                            },
                            {
                              source: '男',
                              target: '苹果',
                              value: 155
                            },
                            {
                              source: '女',
                              target: '苹果',
                              value: 187
                            },
                            {
                              source: '小米',
                              target: '18岁以下',
                              value: 61
                            },
                            {
                              source: '小米',
                              target: '18-24岁',
                              value: 63
                            },
                            {
                              source: '小米',
                              target: '25-34岁',
                              value: 58
                            },
                            {
                              source: '小米',
                              target: '35-44岁',
                              value: 44
                            },
                            {
                              source: '小米',
                              target: '45岁以上',
                              value: 67
                            },
                            {
                              source: '男',
                              target: '小米',
                              value: 168
                            },
                            {
                              source: '女',
                              target: '小米',
                              value: 125
                            },
                            {
                              source: 'oppo',
                              target: '18岁以下',
                              value: 30
                            },
                            {
                              source: 'oppo',
                              target: '18-24岁',
                              value: 22
                            },
                            {
                              source: 'oppo',
                              target: '25-34岁',
                              value: 26
                            },
                            {
                              source: 'oppo',
                              target: '35-44岁',
                              value: 24
                            },
                            {
                              source: 'oppo',
                              target: '45岁以上',
                              value: 32
                            },
                            {
                              source: '男',
                              target: 'oppo',
                              value: 88
                            },
                            {
                              source: '女',
                              target: 'oppo',
                              value: 56
                            },
                            {
                              source: 'vivo',
                              target: '18岁以下',
                              value: 28
                            },
                            {
                              source: 'vivo',
                              target: '18-24岁',
                              value: 20
                            },
                            {
                              source: 'vivo',
                              target: '25-34岁',
                              value: 25
                            },
                            {
                              source: 'vivo',
                              target: '35-44岁',
                              value: 30
                            },
                            {
                              source: 'vivo',
                              target: '45岁以上',
                              value: 35
                            },
                            {
                              source: '男',
                              target: 'vivo',
                              value: 48
                            },
                            {
                              source: '女',
                              target: 'vivo',
                              value: 90
                            },
                            {
                              source: '其他',
                              target: '18岁以下',
                              value: 9
                            },
                            {
                              source: '其他',
                              target: '18-24岁',
                              value: 6
                            },
                            {
                              source: '其他',
                              target: '25-34岁',
                              value: 7
                            },
                            {
                              source: '其他',
                              target: '35-44岁',
                              value: 7
                            },
                            {
                              source: '其他',
                              target: '45岁以上',
                              value: 8
                            },
                            {
                              source: '男',
                              target: '其他',
                              value: 20
                            },
                            {
                              source: '女',
                              target: '其他',
                              value: 17
                            }
                          ]
                        }
                      ]
                    });
const theme = ref('tvision');
const chartType = ref('sankey');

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
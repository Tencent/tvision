<script setup lang="ts">
import { ref } from 'vue';

const options = ref({
                      title: {
                        text: '手机厂商话题',
                        show: true
                      },
                      series: [
                        {
                          name: '词云',
                          type: 'wordcloud',
                          calculateFromCenter: true,
                          data: [
                            {
                              name: '5G',
                              value: 2898
                            },
                            {
                              name: '小米',
                              value: 1320
                            },
                            {
                              name: '三星',
                              value: 1260
                            },
                            {
                              name: '手机',
                              value: 2165
                            },
                            {
                              name: '电池',
                              value: 1896
                            },
                            {
                              name: '华为',
                              value: 2013
                            },
                            {
                              name: '员工',
                              value: 1532
                            },
                            {
                              name: 'oppo',
                              value: 1623
                            },
                            {
                              name: '产能',
                              value: 1320
                            },
                            {
                              name: '全球',
                              value: 1103
                            },
                            {
                              name: '品牌',
                              value: 1025
                            },
                            {
                              name: '梦想',
                              value: 1132
                            },
                            {
                              name: '用户',
                              value: 956
                            },
                            {
                              name: '工厂',
                              value: 921
                            },
                            {
                              name: '出货',
                              value: 853
                            },
                            {
                              name: '性能',
                              value: 821
                            },
                            {
                              name: '守护',
                              value: 642
                            },
                            {
                              name: '自研',
                              value: 320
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
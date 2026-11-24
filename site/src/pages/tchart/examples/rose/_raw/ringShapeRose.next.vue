<script setup lang="ts">
import { ref } from 'vue';

const options = ref({
                      title: {
                        text: '全国省内旅游客流量TOP10',
                        show: true
                      },
                      series: [
                        {
                          name: '全国省内旅游客流量TOP10',
                          type: 'pie',
                          radius: ['50%', '90%'],
                          roseType: 'area',
                          data: [
                            {
                              name: '河北省',
                              value: 450
                            },
                            {
                              name: '江苏省',
                              value: 423
                            },
                            {
                              name: '安徽省',
                              value: 401
                            },
                            {
                              name: '山东省',
                              value: 327
                            },
                            {
                              name: '河南省',
                              value: 316
                            },
                            {
                              name: '湖北省',
                              value: 301
                            },
                            {
                              name: '广西省',
                              value: 240
                            },
                            {
                              name: '四川省',
                              value: 210
                            },
                            {
                              name: '陕西省',
                              value: 150
                            },
                            {
                              name: '广东省',
                              value: 260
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
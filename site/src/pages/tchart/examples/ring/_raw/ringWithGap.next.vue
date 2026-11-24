<script setup lang="ts">
import { ref } from 'vue';

const options = ref({
                      title: {
                        text: '中国直播电商行业市场份额占比',
                        show: true
                      },
                      series: [
                        {
                          name: '中国直播电商行业市场份额占比',
                          type: 'pie',
                          itemStyle: {
                            borderWidth: 1,
                            borderColor: '#fff'
                          },
                          radius: ['70%', '90%'],
                          data: [
                            {
                              name: '平台A',
                              value: 39.5
                            },
                            {
                              name: '平台B',
                              value: 30.6
                            },
                            {
                              name: '平台C',
                              value: 29.6
                            },
                            {
                              name: '其他',
                              value: 10.3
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
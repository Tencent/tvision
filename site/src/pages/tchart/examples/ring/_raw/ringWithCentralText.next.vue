<script setup lang="ts">
import { ref } from 'vue';

const options = ref({
                      title: {
                        show: true,
                        text: '各国咖啡产量',
                        x: 'center',
                        y: 'center',
                        textStyle: {
                          fontSize: 20,
                          color: 'rgba(0, 0, 0, 0.9)'
                        }
                      },
                      series: [
                        {
                          name: '各国咖啡产量',
                          type: 'pie',
                          radius: ['70%', '90%'],
                          data: [
                            {
                              name: '巴西',
                              value: 36.8
                            },
                            {
                              name: '其他',
                              value: 24
                            },
                            {
                              name: '越南',
                              value: 16.2
                            },
                            {
                              name: '哥伦比亚',
                              value: 10.3
                            },
                            {
                              name: '印度尼西亚',
                              value: 6.5
                            },
                            {
                              name: '埃塞俄比亚',
                              value: 6.2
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
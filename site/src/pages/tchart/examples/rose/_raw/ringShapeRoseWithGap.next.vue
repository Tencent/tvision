<script setup lang="ts">
import { ref } from 'vue';

const options = ref({
                      title: {
                        text: '新冠疫情全球形势',
                        show: true
                      },
                      series: [
                        {
                          name: '新冠疫情全球形势',
                          type: 'pie',
                          radius: ['50%', '90%'],
                          roseType: 'area',
                          itemStyle: {
                            borderWidth: 1,
                            borderColor: '#fff'
                          },
                          data: [
                            {
                              name: '美国',
                              value: 245786
                            },
                            {
                              name: '西班牙',
                              value: 222163
                            },
                            {
                              name: '意大利',
                              value: 201435
                            },
                            {
                              name: '法国',
                              value: 185511
                            },
                            {
                              name: '英国',
                              value: 161355
                            },
                            {
                              name: '德国',
                              value: 139512
                            },
                            {
                              name: '土耳其',
                              value: 114633
                            },
                            {
                              name: '俄国',
                              value: 93538
                            },
                            {
                              name: '伊朗',
                              value: 75584
                            },
                            {
                              name: '中国',
                              value: 44539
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
<script setup lang="ts">
import { ref } from 'vue';

const options = ref({
                      title: {
                        text: '2022年中国GDP top10',
                        show: true
                      },
                      xAxis: {
                        type: 'category',
                        data: ['广东', '江苏', '山东', '浙江', '河南', '四川', '湖北', '福建', '湖南', '安徽']
                      },
                      yAxis: {
                        type: 'value'
                      },
                      series: [
                        {
                          name: 'GDP（亿元）',
                          type: 'bar',
                          barWidth: 10,
                          data: [129118.58, 122875.6, 87435, 77715, 61345.05, 56749.8, 53734.92, 53109.85, 48670.37, 45045]
                        }
                      ]
                    });
const theme = ref('tvision');
const chartType = ref('bar');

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
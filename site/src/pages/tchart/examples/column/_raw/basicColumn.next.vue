<script setup lang="ts">
import { ref } from 'vue';

const options = ref({
                      title: {
                        text: '国内新能源Top10汽车品牌销售趋势',
                        show: true
                      },
                      xAxis: {
                        boundaryGap: true,
                        axisLabel: {
                          inside: false
                        },
                        type: 'category',
                        data: ['比亚迪', '大众', '丰田', '本田', '长安', '吉利', '五菱汽车', '日产', '奔驰', '宝马'],
                        axisTick: {
                          alignWithLabel: true
                        }
                      },
                      yAxis: {
                        type: 'value'
                      },
                      series: [
                        {
                          name: '月销量',
                          type: 'bar',
                          data: [169337, 132160, 116895, 73456, 72241, 67175, 65513, 50093, 49412, 49340]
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
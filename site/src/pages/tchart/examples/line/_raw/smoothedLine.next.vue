<script setup lang="ts">
import { ref } from 'vue';

const options = ref({
                      title: {
                        text: '某书店网销书籍趋势',
                        show: true
                      },
                      xAxis: {
                        boundaryGap: false,
                        data: ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月']
                      },
                      yAxis: {
                        type: 'value'
                      },
                      series: [
                        {
                          name: '销量',
                          type: 'line',
                          smooth: true,
                          data: [422, 856, 616, 799, 774, 1125, 852, 963, 863, 921]
                        }
                      ]
                    });
const theme = ref('tvision');
const chartType = ref('line');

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
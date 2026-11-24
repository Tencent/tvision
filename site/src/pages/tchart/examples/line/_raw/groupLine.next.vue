<script setup lang="ts">
import { ref } from 'vue';

const options = ref({
                      title: {
                        text: '热门城市一年降雨量趋势对比',
                        show: true
                      },
                      xAxis: {
                        boundaryGap: false,
                        data: ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月']
                      },
                      yAxis: {
                        type: 'value'
                      },
                      series: [
                        {
                          name: '北京',
                          type: 'line',
                          data: [510, 530, 355, 310, 420, 200, 510, 490, 520, 310, 312, 438]
                        },
                        {
                          name: '广东',
                          type: 'line',
                          data: [520, 1120, 688, 821, 500, 490, 1100, 1030, 1300, 632, 1400, 677]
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
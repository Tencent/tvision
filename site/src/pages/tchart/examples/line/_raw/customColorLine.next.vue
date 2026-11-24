<script setup lang="ts">
import { ref } from 'vue';

const options = ref({
                      title: {
                        text: '百事可乐vs芬达营收对比',
                        show: true
                      },
                      xAxis: {
                        boundaryGap: false,
                        data: [2016, 2017, 2018, 2019, 2020, 2021]
                      },
                      yAxis: {
                        title: {
                          show: true,
                          text: '营业收入(亿美元)'
                        }
                      },
                      series: [
                        {
                          name: '百事可乐',
                          type: 'line',
                          data: [628, 635, 647, 672, 704, 795],
                          color: '#1D7DDB'
                        },
                        {
                          name: '芬达',
                          type: 'line',
                          data: [419, 354, 319, 373, 330, 387],
                          color: '#F49C0F'
                        }
                      ],
                      symbol: {
                        radius: 5,
                        color: '#ffffff',
                        lineWidth: 3
                      }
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
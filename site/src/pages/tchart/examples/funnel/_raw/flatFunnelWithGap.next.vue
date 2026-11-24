<script setup lang="ts">
import { ref } from 'vue';

const options = ref({
                      title: {
                        text: '展厅销售分析',
                        show: true
                      },
                      series: [
                        {
                          name: '展厅销售分析',
                          type: 'funnel',
                          min: 11253,
                          max: 100000,
                          minSize: '7%',
                          gap: -4,
                          data: [
                            {
                              name: '展厅自然进店量',
                              value: 100000
                            },
                            {
                              name: '留档量',
                              value: 42561
                            },
                            {
                              name: '成交量',
                              value: 11253
                            }
                          ]
                        }
                      ]
                    });
const theme = ref('tvision');
const chartType = ref('funnel');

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
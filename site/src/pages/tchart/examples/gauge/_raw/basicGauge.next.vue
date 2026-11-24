<script setup lang="ts">
import { ref } from 'vue';

const options = ref({
                      title: {
                        text: '注册人数目标',
                        show: true
                      },
                      series: [
                        {
                          name: '注册人数目标',
                          type: 'gauge',
                          min: 0,
                          max: 100,
                          detail: {
                            show: true,
                            unit: '%'
                          },
                          data: [
                            {
                              name: '注册用户',
                              value: 7
                            }
                          ]
                        }
                      ]
                    });
const theme = ref('tvision');
const chartType = ref('gauge');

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
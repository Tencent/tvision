<script setup lang="ts">
import { ref } from 'vue';

const options = ref({
                      title: {
                        show: true,
                        text: '代码执行耗时分析'
                      },
                      series: [
                        {
                          name: '火焰图',
                          type: 'flame',
                          backgroundStyle: {
                            show: true,
                            startColor: '#FFF5E4',
                            stopColor: '#fff'
                          }
                        }
                      ]
                    });
const theme = ref('tvision');
const chartType = ref('flame');
const dataLoaded = ref(false);
fetch('/data/flame-1.json')
  .then(rsp => {
    if (rsp.ok) {
      return rsp.json();
    }
  })
  .then((jsonData) => {
    if (jsonData) {
      const { data } = jsonData;
      const handleSeriesItem = (s, index = 0) => {
        if (data[index]) {
          s.data = data[index];
        }
      };
      if (Array.isArray(options.value.series)) {
        options.value.series.forEach(handleSeriesItem);
        options.value.series = options.value.series.filter((s) => s.data);
      } else {
        handleSeriesItem(options.value.series);
      }
      dataLoaded.value = true;
    }
  });
</script>

<template>
  <tvision-charts v-if="dataLoaded" class="chart"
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
<script setup lang="ts">
import { ref } from 'vue';

const options = ref({
                      title: {
                        text: '手机营销方式关注度',
                        show: true
                      },
                      xAxis: {
                        type: 'category',
                        data: ['明星代言', '推出特色功能', '微博活动', '产品风格定义', '饥饿营销', '品牌合作', '公益活动', '产品分期购买', '价格战', '礼品赠送']
                      },
                      yAxis: {
                        type: 'value'
                      },
                      series: [
                        {
                          name: '关注度',
                          type: 'bar',
                          color: ['#0052D9', '#0052D9', '#0052D9', '#F54E4E', '#0052D9', '#0052D9', '#0052D9', '#0052D9', '#0052D9', '#0052D9'],
                          data: [83.26, 76.23, 61.45, 58.32, 50.46, 52.14, 48.67, 46.23, 42.08, 41.23]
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
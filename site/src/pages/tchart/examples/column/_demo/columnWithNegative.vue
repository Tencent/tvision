<template>
  <div class="tvision-demo__container">
    <div class="tvision-demo__body">
      <tvision-charts  class="tvision-demo__content" chartType="bar" :options="options" :theme="theme" />
      
    </div>
  </div>
</template>

<script lang="jsx">

export default {
  props: ['theme'],
  data () {
    return {
      
      options: {
                 title: {
                   text: 'A股各行业涨幅',
                   show: true
                 },
                 xAxis: {
                   boundaryGap: true,
                   axisLabel: {
                     inside: false
                   },
                   type: 'category',
                   data: ['计算机', '传媒', '建筑材料', '电子', '综合', '煤炭'],
                   axisTick: {
                     alignWithLabel: true
                   }
                 },
                 yAxis: {
                   type: 'value',
                   axisLabel: {
                     formatter: (value) => `${value}%`
                   }
                 },
                 series: [
                   {
                     name: '涨幅',
                     type: 'bar',
                     data: [-24.37, -25.98, -27.23, -35.89, 11.65, 12.32]
                   }
                 ],
                 grid: {
                   top: 0,
                   bottom: 0,
                   left: 0,
                   right: 0
                 }
               }
    }
  },
}
</script>

<style lang="less">
.tvision-demo {
  &__container {
    transition: all .3s;
  }
  &__toolbar {
    position: relative;
    height: 40px;
  }
  &__theme {
    position: absolute;
    bottom: 0;
    right: 16px;
  }
  &__body {
    padding: 8px 32px 16px;
  }
  &__content {
    height: 350px;
  }
}
</style>

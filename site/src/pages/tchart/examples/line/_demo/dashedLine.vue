<template>
  <div class="tvision-demo__container">
    <div class="tvision-demo__body">
      <tvision-charts  class="tvision-demo__content" chartType="line" :options="options" :theme="theme" />
      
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
                   text: '用户激活数据',
                   show: true
                 },
                 xAxis: {
                   boundaryGap: false,
                   data: ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月']
                 },
                 yAxis: {
                   axisLabel: {
                     inside: false
                   }
                 },
                 series: [
                   {
                     name: '实际',
                     type: 'line',
                     data: [19888, 31333, 32333, 22222, 41111, 43333, 35666, 45555]
                   },
                   {
                     name: '预测',
                     type: 'line',
                     data: [16888, 21111, 21111, 25555, 66369, 68000, 72000, 95000],
                     lineStyle: {
                       type: 'dotted'
                     }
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

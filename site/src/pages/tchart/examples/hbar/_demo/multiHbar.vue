<template>
  <div class="tvision-demo__container">
    <div class="tvision-demo__body">
      <tvision-charts  class="tvision-demo__content" chartType="HBar" :options="options" :theme="theme" />
      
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
                   text: 'CPU监控',
                   show: true
                 },
                 xAxis: {
                   type: 'value',
                   unit: 'GB'
                 },
                 yAxis: {
                   type: 'category',
                   data: ['ins-demo812', 'ins-demo813', 'ins-demo814']
                 },
                 series: [
                   {
                     name: 'CPU利用率1',
                     names: ['A', 'B', 'C'],
                     type: 'HBar',
                     data: [3.766, 10, 20],
                     maxData: [40, 50, 50]
                   },
                   {
                     name: 'CPU利用率2',
                     names: ['D'],
                     type: 'HBar',
                     data: [4.883],
                     maxData: [30]
                   },
                   {
                     name: 'CPU利用率3',
                     names: ['E', 'F'],
                     type: 'HBar',
                     data: [3.11, 6.43],
                     maxData: [20, 60]
                   }
                 ]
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

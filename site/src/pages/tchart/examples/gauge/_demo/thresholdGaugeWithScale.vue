<template>
  <div class="tvision-demo__container">
    <div class="tvision-demo__body">
      <tvision-charts  class="tvision-demo__content" chartType="gauge" :options="options" :theme="theme" />
      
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
                   text: '财务年营业利润率',
                   show: true
                 },
                 series: [
                   {
                     name: '年营业利润率',
                     type: 'gauge',
                     min: 0,
                     max: 100,
                     thresholds: [25, 50, 75],
                     axisLine: {
                       lineStyle: {
                         color: ['#0052D9', '#2BA471', '#E37318', '#D54941']
                       }
                     },
                     axisLabel: {
                       show: true
                     },
                     detail: {
                       show: true,
                       unit: '%'
                     },
                     data: [
                       {
                         name: '年营业利润率',
                         value: 80
                       }
                     ]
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

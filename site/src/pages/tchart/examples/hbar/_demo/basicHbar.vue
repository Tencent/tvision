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
                   text: '磁盘使用',
                   show: true
                 },
                 xAxis: {
                   type: 'value',
                   unit: 'GB'
                 },
                 yAxis: {
                   type: 'category',
                   data: ['C盘', 'D盘', 'E盘']
                 },
                 series: [
                   {
                     name: 'C盘',
                     names: ['A'],
                     type: 'HBar',
                     data: [143],
                     maxData: [180]
                   },
                   {
                     name: 'D盘',
                     names: ['B'],
                     type: 'HBar',
                     data: [520],
                     maxData: [680]
                   },
                   {
                     name: 'E盘',
                     names: ['C'],
                     type: 'HBar',
                     data: [160],
                     maxData: [450]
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

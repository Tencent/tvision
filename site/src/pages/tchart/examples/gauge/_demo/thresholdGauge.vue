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
                   text: '收入目标达成率',
                   show: true
                 },
                 series: [
                   {
                     name: '收入目标达成率',
                     type: 'gauge',
                     min: 0,
                     max: 150,
                     thresholds: [75],
                     axisLine: {
                       lineStyle: {
                         color: ['#2BA471', '#D54941']
                       }
                     },
                     detail: {
                       show: true,
                       unit: '%'
                     },
                     data: [
                       {
                         name: '收入目标达成率',
                         value: 16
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

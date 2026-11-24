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
                   text: '深圳地铁各条线路客运量',
                   show: true
                 },
                 xAxis: {
                   type: 'category',
                   data: ['1号线', '2号线', '3号线', '5号线', '7号线', '9号线', '11号线']
                 },
                 yAxis: [
                   {
                     title: {
                       show: true,
                       text: '总客运量（万人次）'
                     },
                     type: 'value'
                   },
                   {
                     title: {
                       show: true,
                       text: '日均客流（万人）',
                       textStyle: {
                         align: 'right'
                       }
                     },
                     type: 'value'
                   }
                 ],
                 series: [
                   {
                     name: '总客运量',
                     type: 'bar',
                     data: [45623.8, 20055.6, 30246.3, 35601.3, 18679.6, 14523.6, 16752.4],
                     yAxisIndex: 0
                   },
                   {
                     name: '日均客流',
                     type: 'line',
                     data: [125.3, 63.2, 86.4, 91.5, 52.6, 33.4, 43.9],
                     yAxisIndex: 1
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

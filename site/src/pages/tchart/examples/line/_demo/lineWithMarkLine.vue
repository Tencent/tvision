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
                   text: '深圳一周内AQI指数变化',
                   show: true
                 },
                 xAxis: {
                   type: 'category',
                   boundaryGap: false,
                   data: ['周一', '周二', '周三', '周四', '周五', '周六', '周日']
                 },
                 yAxis: {
                   axisLabel: {
                     inside: false
                   }
                 },
                 series: [
                   {
                     name: 'AQI指数',
                     type: 'line',
                     data: [62, 86, 138, 116, 97, 103, 67],
                     yAxisIndex: 0
                   }
                 ],
                 markLine: {
                   lineStyle: {
                     width: 2,
                     type: 'dashed',
                     opacity: 0.5
                   },
                   data: [
                     {
                       type: 'max',
                       name: '最大值',
                       yAxisIndex: 0
                     }
                   ],
                   precision: 3,
                   label: {}
                 },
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

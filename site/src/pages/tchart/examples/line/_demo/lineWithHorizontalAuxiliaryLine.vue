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
                   show: true,
                   text: '内存使用率'
                 },
                 xAxis: {
                   type: 'category',
                   boundaryGap: false,
                   data: ['0:00', '2:00', '4:00', '6:00', '8:00', '10:00', '12:00', '14:00']
                 },
                 yAxis: {
                   type: 'value',
                   axisLabel: {
                     formatter: (value) => `${value}%`
                   }
                 },
                 series: [
                   {
                     name: '服务器',
                     type: 'line',
                     showType: ['line'],
                     data: [40, 26, 71, 43, 38, 32, 92, 35]
                   }
                 ],
                 markLine: {
                   silent: true,
                   symbol: ['triangle'],
                   lineStyle: {
                     normal: {
                       color: '#e54545',
                       width: 1,
                       type: 'dashed',
                       opacity: 0.8
                     }
                   },
                   data: [
                     {
                       yAxis: 56.5
                     }
                   ],
                   label: {
                     show: false
                   }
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

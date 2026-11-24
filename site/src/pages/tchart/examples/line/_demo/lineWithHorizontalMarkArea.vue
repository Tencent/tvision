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
                   text: '深圳地铁单日人流量分布',
                   show: true
                 },
                 dataZoom: [
                   {start: 0},
                   {
                     type: 'inside'
                   }
                 ],
                 xAxis: {
                   type: 'category',
                   boundaryGap: false,
                   data: ['06:00', '08:00', '10:00', '12:00', '14:00', '16:00', '18:00', '20:00', '22:00']
                 },
                 yAxis: {},
                 series: [
                   {
                     name: '人流量',
                     type: 'line',
                     showType: ['line'],
                     data: [250, 500, 412, 310, 225, 203, 574, 412, 213]
                   }
                 ],
                 markArea: {
                   data: [
                     {
                       data: [
                         {
                           itemStyle: {
                             color: 'red',
                             opacity: 0.1
                           },
                           xAxis: '06:00'
                         },
                         {
                           xAxis: '10:00'
                         }
                       ]
                     },
                     {
                       data: [
                         {
                           itemStyle: {
                             color: 'red',
                             opacity: 0.1
                           },
                           xAxis: '16:00'
                         },
                         {
                           xAxis: '20:00'
                         }
                       ]
                     }
                   ]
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

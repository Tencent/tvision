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
                   text: '最近7天睡眠质量趋势图',
                   show: true
                 },
                 xAxis: {
                   data: ['day1', 'day2', 'day3', 'day4', 'day5', 'day6', 'day7']
                 },
                 yAxis: {
                   type: 'value'
                 },
                 series: [
                   {
                     name: '深睡',
                     type: 'bar',
                     data: [110, 130, 100, 115, 95, 98, 97],
                     stack: 'a',
                     itemStyle: {
                       barBorderWidth: 0.5,
                       barBorderColor: '#fff'
                     }
                   },
                   {
                     name: '潜睡',
                     type: 'bar',
                     data: [263, 298, 310, 360, 410, 398, 956],
                     stack: 'a',
                     itemStyle: {
                       barBorderWidth: 0.5,
                       barBorderColor: '#fff'
                     }
                   },
                   {
                     name: '清醒',
                     type: 'bar',
                     data: [120, 100, 90, 150, 170, 200, 130],
                     stack: 'a',
                     itemStyle: {
                       barBorderWidth: 0.5,
                       barBorderColor: '#fff'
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

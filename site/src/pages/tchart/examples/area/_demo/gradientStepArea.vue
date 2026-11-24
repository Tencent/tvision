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
                   text: '历年春节电影档观影人次走势',
                   show: true
                 },
                 xAxis: {
                   type: 'category',
                   boundaryGap: false,
                   data: ['2011', '2012', '2013', '2014', '2015', '2016', '2017', '2018', '2019', '2020', '2021', '2022']
                 },
                 yAxis: [
                   {
                     type: 'value',
                     axisLabel: {
                       inside: false,
                       formatter: (value) => `${value}亿`
                     }
                   }
                 ],
                 legend: {
                   show: false
                 },
                 series: [
                   {
                     name: '人次',
                     type: 'line',
                     step: 'end',
                     areaStyle: {},
                     data: [1.25, 1.32, 1.41, 1.48, 1.51, 1.56, 1.59, 1.86, 2.13, 2.19, 2.27, 2.31]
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

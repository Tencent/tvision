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
                   text: '近12年某国人口趋势',
                   show: true
                 },
                 xAxis: {
                   boundaryGap: false,
                   data: ['2011', '2012', '2013', '2014', '2015', '2016', '2017', '2018', '2019', '2020', '2021', '2022'],
                   axisLabel: {
                     formatter: (value) => `${value}年`
                   }
                 },
                 yAxis: {
                   type: 'value',
                   axisLabel: {
                     formatter: (value) => `${value}万`
                   }
                 },
                 series: [
                   {
                     name: '人口',
                     type: 'line',
                     data: [111899, 136851, 126987, 147553, 167462, 151271, 158411, 140124, 120987, 141260, 121175, 111271]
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

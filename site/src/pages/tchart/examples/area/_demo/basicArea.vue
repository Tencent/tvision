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
                   text: '中国人口出生情况走势图',
                   show: true
                 },
                 xAxis: {
                   type: 'category',
                   boundaryGap: false,
                   data: ['1950', '1960', '1970', '1980', '1990', '2000', '2010', '2020']
                 },
                 yAxis: {
                   axisLabel: {
                     inside: false,
                     formatter: function formatter(value) {
                                   return value ? `${value}亿` : value;
                               }
                   }
                 },
                 series: [
                   {
                     data: [1395, 1685, 2125, 2645, 3210, 3715, 4158, 4566],
                     type: 'line',
                     name: '出生人口',
                     areaStyle: {}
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

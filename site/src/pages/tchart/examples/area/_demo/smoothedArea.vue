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
                   text: '某游戏app未成年用户使用总时长趋势',
                   show: true
                 },
                 xAxis: {
                   type: 'category',
                   boundaryGap: false,
                   data: ['2022-11', '2022-12', '2023-01', '2023-02', '2023-03', '2023-04']
                 },
                 yAxis: {
                   axisLabel: {
                     inside: false
                   }
                 },
                 series: [
                   {
                     data: [15.3, 16.4, 17.2, 18.6, 18.3, 18.5],
                     type: 'line',
                     name: '时长',
                     smooth: true,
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

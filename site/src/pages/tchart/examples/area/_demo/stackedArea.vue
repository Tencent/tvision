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
                   text: '个人收入统计',
                   show: true
                 },
                 xAxis: {
                   type: 'category',
                   boundaryGap: false,
                   data: ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月']
                 },
                 yAxis: {
                   axisLabel: {
                     inside: false
                   }
                 },
                 series: [
                   {
                     name: '工资收入',
                     type: 'line',
                     areaStyle: {},
                     data: [3500, 3800, 4100, 3200, 10600, 15300, 20000, 22000],
                     stack: 'a'
                   },
                   {
                     name: '兼职收入',
                     type: 'line',
                     areaStyle: {},
                     data: [2100, 2600, 1600, 2300, 1800, 1500, 1700, 3000],
                     stack: 'a'
                   },
                   {
                     name: '理财收入',
                     type: 'line',
                     areaStyle: {},
                     data: [1007, 1260, 1630, 1302, 1402, 1203, 1600, 2000],
                     stack: 'a'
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

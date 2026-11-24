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
                   text: '全国卫生支出重点三项历年变化',
                   show: true
                 },
                 xAxis: {
                   data: ['2018', '2019', '2020', '2021', '2022']
                 },
                 yAxis: {
                   type: 'value',
                   axisLabel: {
                     formatter: (value) => `${value}亿`
                   }
                 },
                 series: [
                   {
                     name: '基层医疗卫生机构',
                     type: 'bar',
                     barWidth: '60%',
                     data: [1366, 1520, 1630, 1523, 1456]
                   },
                   {
                     name: '公共卫生',
                     type: 'bar',
                     barWidth: '60%',
                     data: [2323, 2156, 3798, 3512, 3216]
                   },
                   {
                     name: '公立医院',
                     type: 'bar',
                     barWidth: '60%',
                     data: [2165, 3673, 2846, 2514, 2413]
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

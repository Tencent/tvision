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
                   text: '2010-2016一线城市房价情况',
                   show: true
                 },
                 xAxis: [
                   {
                     type: 'value',
                     axisLine: {
                       show: false
                     },
                     axisLabel: {
                       show: true
                     },
                     axisTick: {
                       show: false
                     },
                     splitLine: {
                       show: true
                     }
                   }
                 ],
                 yAxis: {
                   type: 'category',
                   axisLine: {
                     show: true
                   },
                   axisTick: {
                     show: true
                   },
                   splitLine: {
                     show: false
                   },
                   data: ['2016', '2014', '2012', '2010']
                 },
                 series: [
                   {
                     name: '北京',
                     type: 'bar',
                     data: [12103, 16234, 17532, 17826]
                   },
                   {
                     name: '上海',
                     type: 'bar',
                     data: [8653, 13458, 12340, 25643]
                   },
                   {
                     name: '广州',
                     type: 'bar',
                     data: [9621, 12645, 12245, 16530]
                   },
                   {
                     name: '深圳',
                     type: 'bar',
                     data: [12632, 19530, 22345, 31952]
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

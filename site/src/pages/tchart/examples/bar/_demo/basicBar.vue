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
                   text: '世界石油年产量前十国家',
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
                   axisLabel: {},
                   axisTick: {
                     show: true
                   },
                   splitLine: {
                     show: false
                   },
                   data: ['科威特', '巴西', '加拿大', '伊朗', '伊拉克', '中国', '阿联酋', '沙特阿拉伯', '俄罗斯', '美国']
                 },
                 series: [
                   {
                     name: '石油年产量',
                     type: 'bar',
                     data: [141, 152.8, 163.8, 170.2, 181, 230.2, 237.9, 533.6, 556.1, 726.7]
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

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
                   text: '2022年中国GDP top10',
                   show: true
                 },
                 xAxis: {
                   type: 'category',
                   data: ['广东', '江苏', '山东', '浙江', '河南', '四川', '湖北', '福建', '湖南', '安徽']
                 },
                 yAxis: {
                   type: 'value'
                 },
                 series: [
                   {
                     name: 'GDP（亿元）',
                     type: 'bar',
                     barWidth: 10,
                     data: [129118.58, 122875.6, 87435, 77715, 61345.05, 56749.8, 53734.92, 53109.85, 48670.37, 45045]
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

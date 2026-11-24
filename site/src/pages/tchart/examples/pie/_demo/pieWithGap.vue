<template>
  <div class="tvision-demo__container">
    <div class="tvision-demo__body">
      <tvision-charts  class="tvision-demo__content" chartType="pie" :options="options" :theme="theme" />
      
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
                   text: '2021我国粮食产量细分结构对比',
                   show: true
                 },
                 series: [
                   {
                     name: '2021我国粮食产量细分结构对比',
                     type: 'pie',
                     radius: [0, '90%'],
                     itemStyle: {
                       borderWidth: 1,
                       borderColor: '#fff'
                     },
                     data: [
                       {
                         name: '玉米',
                         value: 42.53
                       },
                       {
                         name: '稻谷',
                         value: 29.68
                       },
                       {
                         name: '小麦',
                         value: 20.39
                       },
                       {
                         name: '薯类',
                         value: 4.52
                       },
                       {
                         name: '豆类',
                         value: 2.88
                       }
                     ]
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

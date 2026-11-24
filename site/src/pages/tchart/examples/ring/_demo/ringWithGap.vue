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
                   text: '中国直播电商行业市场份额占比',
                   show: true
                 },
                 series: [
                   {
                     name: '中国直播电商行业市场份额占比',
                     type: 'pie',
                     itemStyle: {
                       borderWidth: 1,
                       borderColor: '#fff'
                     },
                     radius: ['70%', '90%'],
                     data: [
                       {
                         name: '平台A',
                         value: 39.5
                       },
                       {
                         name: '平台B',
                         value: 30.6
                       },
                       {
                         name: '平台C',
                         value: 29.6
                       },
                       {
                         name: '其他',
                         value: 10.3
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

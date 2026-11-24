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
                   text: '各浏览器用户使用情况占比',
                   show: true
                 },
                 series: [
                   {
                     name: '各浏览器用户使用情况占比',
                     type: 'pie',
                     roseType: 'area',
                     radius: [0, '90%'],
                     itemStyle: {
                       borderWidth: 1,
                       borderColor: '#fff'
                     },
                     data: [
                       {
                         name: 'IE',
                         value: 26
                       },
                       {
                         name: 'Chrome',
                         value: 22
                       },
                       {
                         name: 'Firefox',
                         value: 15
                       },
                       {
                         name: 'Safari',
                         value: 14
                       },
                       {
                         name: 'Opera',
                         value: 13
                       },
                       {
                         name: 'others',
                         value: 10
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

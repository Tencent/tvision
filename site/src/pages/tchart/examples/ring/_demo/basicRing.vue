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
                   text: '垃圾分类占比',
                   show: true
                 },
                 series: [
                   {
                     name: '垃圾分类占比',
                     type: 'pie',
                     radius: ['70%', '90%'],
                     data: [
                       {
                         name: '纸类',
                         value: 34
                       },
                       {
                         name: '塑料',
                         value: 21
                       },
                       {
                         name: '包装盒',
                         value: 17
                       },
                       {
                         name: '织物',
                         value: 15
                       },
                       {
                         name: '金属',
                         value: 8
                       },
                       {
                         name: '书本',
                         value: 5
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

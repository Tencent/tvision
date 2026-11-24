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
                   text: '中国茶叶产量结构占比情况（单位：%）',
                   show: true
                 },
                 series: [
                   {
                     name: '中国茶叶产量结构占比情况（单位：%）',
                     type: 'pie',
                     radius: [0, '90%'],
                     data: [
                       {
                         name: '绿茶',
                         value: 62.18
                       },
                       {
                         name: '黑茶',
                         value: 14.3
                       },
                       {
                         name: '红茶',
                         value: 11.6
                       },
                       {
                         name: '乌龙茶',
                         value: 9.45
                       },
                       {
                         name: '白茶',
                         value: 1.82
                       },
                       {
                         name: '黄茶',
                         value: 0.56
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

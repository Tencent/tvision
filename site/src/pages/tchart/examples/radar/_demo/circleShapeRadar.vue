<template>
  <div class="tvision-demo__container">
    <div class="tvision-demo__body">
      <tvision-charts  class="tvision-demo__content" chartType="radar" :options="options" :theme="theme" />
      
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
                   text: '互联网大厂求职分析',
                   show: true
                 },
                 radar: {
                   shape: 'circle',
                   indicator: [
                     {
                       name: '推荐度',
                       max: 100
                     },
                     {
                       name: '面试难度',
                       max: 100
                     },
                     {
                       name: '前景看好',
                       max: 100
                     },
                     {
                       name: 'CEO/董事长认可度',
                       max: 100
                     }
                   ]
                 },
                 series: [
                   {
                     name: '互联网大厂求职分析',
                     type: 'radar',
                     data: [
                       {
                         value: [100, 100, 100, 100],
                         name: '腾讯'
                       },
                       {
                         value: [30, 100, 30, 65],
                         name: '百度'
                       },
                       {
                         value: [85, 30, 55, 80],
                         name: '阿里巴巴'
                       },
                       {
                         value: [92, 92, 92, 92],
                         name: '整体水平'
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

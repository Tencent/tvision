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
                   show: true,
                   text: '各国咖啡产量',
                   x: 'center',
                   y: 'center',
                   textStyle: {
                     fontSize: 20,
                     color: 'rgba(0, 0, 0, 0.9)'
                   }
                 },
                 series: [
                   {
                     name: '各国咖啡产量',
                     type: 'pie',
                     radius: ['70%', '90%'],
                     data: [
                       {
                         name: '巴西',
                         value: 36.8
                       },
                       {
                         name: '其他',
                         value: 24
                       },
                       {
                         name: '越南',
                         value: 16.2
                       },
                       {
                         name: '哥伦比亚',
                         value: 10.3
                       },
                       {
                         name: '印度尼西亚',
                         value: 6.5
                       },
                       {
                         name: '埃塞俄比亚',
                         value: 6.2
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

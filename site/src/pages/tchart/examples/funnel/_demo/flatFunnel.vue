<template>
  <div class="tvision-demo__container">
    <div class="tvision-demo__body">
      <tvision-charts  class="tvision-demo__content" chartType="funnel" :options="options" :theme="theme" />
      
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
                   text: '某电商平台转化分析',
                   show: true
                 },
                 series: [
                   {
                     name: '某电商平台转化分析',
                     type: 'funnel',
                     min: 10.78,
                     max: 12.7,
                     minSize: '23%',
                     data: [
                       {
                         name: '进入主页',
                         value: 12.7
                       },
                       {
                         name: '进入试用',
                         value: 11.56
                       },
                       {
                         name: '生成订单',
                         value: 11.03
                       },
                       {
                         name: '完成支付',
                         value: 10.78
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

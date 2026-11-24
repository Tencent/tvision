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
                   text: '用户直播购物消费分析',
                   show: true
                 },
                 series: [
                   {
                     type: 'funnel',
                     sort: 'descending',
                     gap: -4,
                     conversion: {
                       show: true,
                       labelLine: {
                         show: true
                       }
                     },
                     label: {
                       show: true,
                       position: 'inside'
                     },
                     data: [
                       {
                         name: '激活注册APP',
                         value: 100
                       },
                       {
                         name: '注册账号',
                         value: 85
                       },
                       {
                         name: '进入直播间',
                         value: 70
                       },
                       {
                         name: '开始互动',
                         value: 45
                       },
                       {
                         name: '购买礼物',
                         value: 21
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

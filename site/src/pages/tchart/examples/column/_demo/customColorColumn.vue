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
                   text: '手机营销方式关注度',
                   show: true
                 },
                 xAxis: {
                   type: 'category',
                   data: ['明星代言', '推出特色功能', '微博活动', '产品风格定义', '饥饿营销', '品牌合作', '公益活动', '产品分期购买', '价格战', '礼品赠送']
                 },
                 yAxis: {
                   type: 'value'
                 },
                 series: [
                   {
                     name: '关注度',
                     type: 'bar',
                     color: ['#0052D9', '#0052D9', '#0052D9', '#F54E4E', '#0052D9', '#0052D9', '#0052D9', '#0052D9', '#0052D9', '#0052D9'],
                     data: [83.26, 76.23, 61.45, 58.32, 50.46, 52.14, 48.67, 46.23, 42.08, 41.23]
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

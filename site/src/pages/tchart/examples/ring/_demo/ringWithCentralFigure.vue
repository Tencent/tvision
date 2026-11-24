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
                   text: '登录用户数',
                   subtext: '81,753',
                   x: 'center',
                   y: 'center',
                   textStyle: {
                     fontSize: 12,
                     color: 'rgba(0, 0, 0, 0.6)',
                     fontWeight: 400
                   },
                   subtextStyle: {
                     fontSize: 36,
                     color: 'rgba(0, 0, 0, 0.9)',
                     fontWeight: 700
                   }
                 },
                 series: [
                   {
                     name: '某房地产用户行为分析',
                     type: 'pie',
                     radius: ['70%', '90%'],
                     data: [
                       {
                         name: 'IM咨询',
                         value: 38.54
                       },
                       {
                         name: '400来电',
                         value: 28.65
                       },
                       {
                         name: '楼盘订阅',
                         value: 15.23
                       },
                       {
                         name: '楼盘收藏',
                         value: 12.26
                       },
                       {
                         name: '活动报名量',
                         value: 5.32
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

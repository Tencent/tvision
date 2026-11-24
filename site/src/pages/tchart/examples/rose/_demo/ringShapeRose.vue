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
                   text: '全国省内旅游客流量TOP10',
                   show: true
                 },
                 series: [
                   {
                     name: '全国省内旅游客流量TOP10',
                     type: 'pie',
                     radius: ['50%', '90%'],
                     roseType: 'area',
                     data: [
                       {
                         name: '河北省',
                         value: 450
                       },
                       {
                         name: '江苏省',
                         value: 423
                       },
                       {
                         name: '安徽省',
                         value: 401
                       },
                       {
                         name: '山东省',
                         value: 327
                       },
                       {
                         name: '河南省',
                         value: 316
                       },
                       {
                         name: '湖北省',
                         value: 301
                       },
                       {
                         name: '广西省',
                         value: 240
                       },
                       {
                         name: '四川省',
                         value: 210
                       },
                       {
                         name: '陕西省',
                         value: 150
                       },
                       {
                         name: '广东省',
                         value: 260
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

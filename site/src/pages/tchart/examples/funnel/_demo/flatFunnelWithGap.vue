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
                   text: '展厅销售分析',
                   show: true
                 },
                 series: [
                   {
                     name: '展厅销售分析',
                     type: 'funnel',
                     min: 11253,
                     max: 100000,
                     minSize: '7%',
                     gap: -4,
                     data: [
                       {
                         name: '展厅自然进店量',
                         value: 100000
                       },
                       {
                         name: '留档量',
                         value: 42561
                       },
                       {
                         name: '成交量',
                         value: 11253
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

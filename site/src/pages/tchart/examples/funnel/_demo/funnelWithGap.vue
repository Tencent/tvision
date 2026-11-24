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
                   text: 'HR招聘数据分析',
                   show: true
                 },
                 series: [
                   {
                     name: 'HR招聘数据分析',
                     type: 'funnel',
                     min: 0,
                     max: 1500,
                     gap: -4,
                     data: [
                       {
                         name: '简历数量',
                         value: 1500
                       },
                       {
                         name: '建立筛选',
                         value: 1200
                       },
                       {
                         name: '初试人数',
                         value: 800
                       },
                       {
                         name: '复试人数',
                         value: 600
                       },
                       {
                         name: '录用人数',
                         value: 300
                       },
                       {
                         name: '入职人数',
                         value: 100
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

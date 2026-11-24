<template>
  <div class="tvision-demo__container">
    <div class="tvision-demo__body">
      <tvision-charts  class="tvision-demo__content" chartType="wordcloud" :options="options" :theme="theme" />
      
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
                   text: '手机厂商话题',
                   show: true
                 },
                 series: [
                   {
                     name: '词云',
                     type: 'wordcloud',
                     calculateFromCenter: true,
                     data: [
                       {
                         name: '5G',
                         value: 2898
                       },
                       {
                         name: '小米',
                         value: 1320
                       },
                       {
                         name: '三星',
                         value: 1260
                       },
                       {
                         name: '手机',
                         value: 2165
                       },
                       {
                         name: '电池',
                         value: 1896
                       },
                       {
                         name: '华为',
                         value: 2013
                       },
                       {
                         name: '员工',
                         value: 1532
                       },
                       {
                         name: 'oppo',
                         value: 1623
                       },
                       {
                         name: '产能',
                         value: 1320
                       },
                       {
                         name: '全球',
                         value: 1103
                       },
                       {
                         name: '品牌',
                         value: 1025
                       },
                       {
                         name: '梦想',
                         value: 1132
                       },
                       {
                         name: '用户',
                         value: 956
                       },
                       {
                         name: '工厂',
                         value: 921
                       },
                       {
                         name: '出货',
                         value: 853
                       },
                       {
                         name: '性能',
                         value: 821
                       },
                       {
                         name: '守护',
                         value: 642
                       },
                       {
                         name: '自研',
                         value: 320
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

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
                   text: '访问量来源分析',
                   show: true
                 },
                 series: [
                   {
                     name: '访问量来源分析',
                     type: 'pie',
                     radius: ['70%', '90%'],
                     autoMerge: true,
                     data: [
                       {
                         value: 501,
                         name: '联盟广告'
                       },
                       {
                         value: 500,
                         name: '直接访问'
                       },
                       {
                         value: 181,
                         name: '搜索引擎'
                       },
                       {
                         value: 140,
                         name: '视频广告'
                       },
                       {
                         value: 108,
                         name: '搜索引擎1'
                       },
                       {
                         value: 98,
                         name: '搜索引擎2'
                       },
                       {
                         value: 88,
                         name: '搜索引擎3'
                       },
                       {
                         value: 78,
                         name: '搜索引擎4'
                       },
                       {
                         value: 68,
                         name: '搜索引擎5'
                       },
                       {
                         value: 58,
                         name: '搜索引擎21'
                       },
                       {
                         value: 48,
                         name: '搜索引擎22'
                       },
                       {
                         value: 38,
                         name: '搜索引擎23'
                       },
                       {
                         value: 28,
                         name: '搜索引擎24'
                       },
                       {
                         value: 18,
                         name: '搜索引擎25'
                       },
                       {
                         value: 14,
                         name: '邮件营销'
                       },
                       {
                         value: 8,
                         name: '搜索引擎31'
                       },
                       {
                         value: 8,
                         name: '搜索引擎32'
                       },
                       {
                         value: 8,
                         name: '搜索引擎33'
                       },
                       {
                         value: 8,
                         name: '搜索引擎34'
                       },
                       {
                         value: 8,
                         name: '搜索引擎35'
                       }
                     ],
                     label: {
                       show: true
                     },
                     labelLine: {
                       normal: {
                         show: true
                       }
                     }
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

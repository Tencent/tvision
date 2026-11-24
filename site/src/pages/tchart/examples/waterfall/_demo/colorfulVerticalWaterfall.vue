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
                   text: '月消费支出构成',
                   show: true
                 },
                 tooltip: {
                   formatter: (params) => {
                               if (!params[1]) {
                                   return '';
                               }
                               const tar = params[1];
                               return [
                                   tar.marker,
                                   `<span style="vertical-align:middle;">${tar.name}</span>`,
                                   `<span style="margin-left: 16px;vertical-align:middle;font-weight:700;">${tar.value}元</span>`,
                               ].join('');
                           }
                 },
                 xAxis: {
                   type: 'category',
                   data: ['房租', '餐饮', '交通', '通讯', '水电', '其他', '合计']
                 },
                 yAxis: [
                   {
                     type: 'value',
                     axisLabel: {
                       formatter: (value) => `${value}元`
                     },
                     containerDomId: 'axisDomId'
                   }
                 ],
                 legend: {
                   show: false
                 },
                 series: [
                   {
                     name: '辅助',
                     type: 'bar',
                     stack: 'a',
                     barWidth: '30%',
                     itemStyle: {
                       color: 'rgba(0,0,0,0)'
                     },
                     data: [0, 3900, 6400, 7900, 8900, 9600, 0]
                   },
                   {
                     name: '金额',
                     type: 'bar',
                     stack: 'a',
                     barWidth: '30%',
                     itemStyle: {
                       color: ['#0052D9', '#029CD4', '#2BA471', '#F5BA18', '#E37318', '#D54941', '#E851B3']
                     },
                     data: [3900, 2500, 1500, 1000, 700, 400, 10000]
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

<template>
  <div class="tvision-demo__container">
    <div class="tvision-demo__body">
      <tvision-charts  class="tvision-demo__content" chartType="line" :options="options" :theme="theme" />
      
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
                   text: '热门城市一年降雨量趋势对比',
                   show: true
                 },
                 xAxis: {
                   boundaryGap: false,
                   data: ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月']
                 },
                 yAxis: {
                   type: 'value'
                 },
                 series: [
                   {
                     name: '北京',
                     type: 'line',
                     data: [510, 530, 355, 310, 420, 200, 510, 490, 520, 310, 312, 438]
                   },
                   {
                     name: '广东',
                     type: 'line',
                     data: [520, 1120, 688, 821, 500, 490, 1100, 1030, 1300, 632, 1400, 677]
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

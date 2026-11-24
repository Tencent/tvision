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
                   text: '百事可乐vs芬达营收对比',
                   show: true
                 },
                 xAxis: {
                   boundaryGap: false,
                   data: [2016, 2017, 2018, 2019, 2020, 2021]
                 },
                 yAxis: {
                   title: {
                     show: true,
                     text: '营业收入(亿美元)'
                   }
                 },
                 series: [
                   {
                     name: '百事可乐',
                     type: 'line',
                     data: [628, 635, 647, 672, 704, 795],
                     color: '#1D7DDB'
                   },
                   {
                     name: '芬达',
                     type: 'line',
                     data: [419, 354, 319, 373, 330, 387],
                     color: '#F49C0F'
                   }
                 ],
                 symbol: {
                   radius: 5,
                   color: '#ffffff',
                   lineWidth: 3
                 },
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

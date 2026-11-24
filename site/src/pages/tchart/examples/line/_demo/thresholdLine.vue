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
                   text: '智能监测-动态阈值 业务指标',
                   show: true
                 },
                 xAxis: {
                   boundaryGap: false,
                   data: ['1/1', '1/2', '1/3', '1/4', '1/5', '1/6', '1/7', '1/8', '1/9']
                 },
                 yAxis: [
                   {
                     threshold: {
                       upperBoundValue: [562, 543, 536, 545, 462, 495, 589, 523, 516],
                       lowerBoundValue: [425, 430, 452, 415, 398, 426, 510, 463, 432],
                       backgroundColor: 'rgba(0, 85, 217, 0.1)'
                     }
                   }
                 ],
                 series: [
                   {
                     name: '容量',
                     type: 'line',
                     data: [468, 462, 562, 465, 482, 465, 531, 362, 468]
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

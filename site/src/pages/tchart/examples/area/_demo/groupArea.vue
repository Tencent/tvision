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
                 xAxis: {
                   type: 'category',
                   boundaryGap: false,
                   data: ['2017', '2018', '2019', '2020', '2021', '2022']
                 },
                 yAxis: {
                   axisLabel: {
                     inside: false
                   }
                 },
                 title: {
                   show: true,
                   text: '2017-2022机器人、传感器市场规模'
                 },
                 series: [
                   {
                     data: [448, 532, 942, 813, 921, 1122],
                     type: 'line',
                     name: '机器人',
                     areaStyle: {}
                   },
                   {
                     data: [428, 898, 862, 1103, 997, 1022],
                     type: 'line',
                     name: '传感器',
                     areaStyle: {}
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

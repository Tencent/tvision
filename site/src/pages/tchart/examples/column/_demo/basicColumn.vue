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
                   text: '国内新能源Top10汽车品牌销售趋势',
                   show: true
                 },
                 xAxis: {
                   boundaryGap: true,
                   axisLabel: {
                     inside: false
                   },
                   type: 'category',
                   data: ['比亚迪', '大众', '丰田', '本田', '长安', '吉利', '五菱汽车', '日产', '奔驰', '宝马'],
                   axisTick: {
                     alignWithLabel: true
                   }
                 },
                 yAxis: {
                   type: 'value'
                 },
                 series: [
                   {
                     name: '月销量',
                     type: 'bar',
                     data: [169337, 132160, 116895, 73456, 72241, 67175, 65513, 50093, 49412, 49340]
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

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
                   text: '新冠疫情全球形势',
                   show: true
                 },
                 series: [
                   {
                     name: '新冠疫情全球形势',
                     type: 'pie',
                     radius: ['50%', '90%'],
                     roseType: 'area',
                     itemStyle: {
                       borderWidth: 1,
                       borderColor: '#fff'
                     },
                     data: [
                       {
                         name: '美国',
                         value: 245786
                       },
                       {
                         name: '西班牙',
                         value: 222163
                       },
                       {
                         name: '意大利',
                         value: 201435
                       },
                       {
                         name: '法国',
                         value: 185511
                       },
                       {
                         name: '英国',
                         value: 161355
                       },
                       {
                         name: '德国',
                         value: 139512
                       },
                       {
                         name: '土耳其',
                         value: 114633
                       },
                       {
                         name: '俄国',
                         value: 93538
                       },
                       {
                         name: '伊朗',
                         value: 75584
                       },
                       {
                         name: '中国',
                         value: 44539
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

<template>
  <div class="tvision-demo__container">
    <div class="tvision-demo__body">
      <tvision-charts  class="tvision-demo__content" chartType="radar" :options="options" :theme="theme" />
      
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
                   text: '迈阿密热火队首发的两名篮球选手',
                   show: true
                 },
                 radar: {
                   indicator: [
                     {
                       name: '得分',
                       max: 20
                     },
                     {
                       name: '篮板',
                       max: 10
                     },
                     {
                       name: '助攻',
                       max: 2
                     },
                     {
                       name: '抢断',
                       max: 1.5
                     },
                     {
                       name: '封盖',
                       max: 1
                     }
                   ]
                 },
                 series: [
                   {
                     name: '迈阿密热火队首发的两名篮球选手',
                     type: 'radar',
                     data: [
                       {
                         value: [17.2, 7.9, 1.6, 0.8, 0.8],
                         name: 'Chris Bosh',
                         areaStyle: {
                           color: '#0052d9',
                           opacity: 0.15
                         }
                       },
                       {
                         value: [5.3, 2.5, 1.2, 1.3, 0.6],
                         name: 'Shane Battier',
                         areaStyle: {
                           color: '#029CD4',
                           opacity: 0.15
                         }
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

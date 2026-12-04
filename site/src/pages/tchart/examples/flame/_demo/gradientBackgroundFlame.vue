<template>
  <div class="tvision-demo__container">
    <div class="tvision-demo__body">
      <tvision-charts v-if="dataLoaded" class="tvision-demo__content" chartType="flame" :options="options" :theme="theme" />
      <template v-else />
    </div>
  </div>
</template>

<script lang="jsx">
import { loadRemoteData } from '../../../../../utils/request'
export default {
  props: ['theme'],
  data () {
    return {
      dataLoaded: false,
      options: {
                 title: {
                   show: true,
                   text: '代码执行耗时分析'
                 },
                 series: [
                   {
                     name: '火焰图',
                     type: 'flame',
                     backgroundStyle: {
                       show: true,
                       startColor: '#FFF5E4',
                       stopColor: '#fff'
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
  created () {
    loadRemoteData('/data/flame-1.json')
      .then((jsonData) => {
        if (jsonData) {
          const { data } = jsonData
          const handleSeriesItem = (s, index = 0) => {
            if (data[index]) {
              s.data = data[index]
            }
          }
          if (Array.isArray(this.options.series)) {
            this.options.series.forEach(handleSeriesItem)
            this.options.series = this.options.series.filter((s) => s.data)
          } else {
            handleSeriesItem(this.options.series)
          }
          this.dataLoaded = true
        }
      })
  }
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

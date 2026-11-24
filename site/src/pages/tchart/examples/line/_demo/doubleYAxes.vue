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
                   boundaryGap: false,
                   data: ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月']
                 },
                 yAxis: [
                   {
                     title: {
                       show: true,
                       text: '内存使用量（Bytes）'
                     },
                     type: 'value',
                     defaultData: ['0', '1', '2', '3', '4', '5', '6', '7'],
                     axisLine: {
                       show: false
                     }
                   },
                   {
                     title: {
                       show: true,
                       text: 'CPU利用率（%）',
                       textStyle: {
                         align: 'right'
                       }
                     },
                     type: 'value',
                     defaultData: ['0', '10', '20', '30', '40', '50', '60', '70'],
                     axisLine: {
                       show: false
                     }
                   }
                 ],
                 tooltip: {
                   formatter: (params) => {
                               const legalSeries = params?.filter?.((param) => param.seriesType === 'line') || [];
                               const [firstParam] = legalSeries;
                               if (!legalSeries.length)
                                   return '';
                               return `<table style="font-family:-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,Hiragino Sans GB,Microsoft YaHei UI,Microsoft YaHei,Source Han Sans CN,sans-serif,Apple Color Emoji,Segoe UI Emoji,Segoe UI Symbol;border-collapse:collapse;">
                     <tbody>
                       
                     <tr style="color:rgba(0, 0, 0, 0.6);font-weight:600;line-height:1;font-size:14px;">
                       <td colspan="3" style="padding-bottom:12px">
                         <span style="vertical-align:middle;">${firstParam.name}</span>
                       </td>
                     </tr>
                     ${legalSeries.map((param, index) => {
                                   let { value } = param;
                                   if (index) {
                                       value = `${value}%`;
                                   }
                                   else {
                                       value = `${value}Bytes`;
                                   }
                                   return `
                         <tr style="font-size:12px;line-height:1;color:rgba(0, 0, 0, 0.6);vertical-align:bottom;">
                           <td style="vertical-align:middle;${index ? 'padding-top:8px;' : ''}">
                             ${param.marker}
                           </td><td style="vertical-align:middle;${index ? 'padding-top:8px;' : ''}">
                             <span style="vertical-align:middle;">${param.seriesName}</span>
                           </td><td style="vertical-align:middle;${index ? 'padding-top:8px;' : ''}">
                             <span style="vertical-align:middle;font-weight: 700;padding-left:16px;">${value}<span>
                           </td>
                         </tr>
                       `;
                               }).join('')}
                     </tbody>
                   </table>`;
                           }
                 },
                 title: {
                   show: true,
                   text: '内存CPU监测'
                 },
                 series: [
                   {
                     name: '内存使用量',
                     type: 'line',
                     data: [12888, 28500, 20500, 33333, 60130, 65555, 71222, 92333],
                     yAxisIndex: 0
                   },
                   {
                     name: 'CPU利用率',
                     type: 'line',
                     data: [9.8, 38, 18, 12, 21.3, 24, 55, 88],
                     yAxisIndex: 1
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

export default {
                 title: {
                   show: true,
                   text: '代码执行耗时分析'
                 },
                 series: [
                   {
                     name: '火焰图',
                     type: 'flame',
                     itemStyle: {
                       calcFillColor: (data) => (data.value > 4000 ? 'red' : '')
                     }
                   }
                 ]
               }


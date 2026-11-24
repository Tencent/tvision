export default {
                 title: {
                   text: '收入目标达成率',
                   show: true
                 },
                 series: [
                   {
                     name: '收入目标达成率',
                     type: 'gauge',
                     min: 0,
                     max: 150,
                     thresholds: [75],
                     axisLine: {
                       lineStyle: {
                         color: ['#2BA471', '#D54941']
                       }
                     },
                     detail: {
                       show: true,
                       unit: '%'
                     },
                     data: [
                       {
                         name: '收入目标达成率',
                         value: 16
                       }
                     ]
                   }
                 ]
               }


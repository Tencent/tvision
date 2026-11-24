export default {
                 title: {
                   text: '磁盘使用',
                   show: true
                 },
                 xAxis: {
                   type: 'value',
                   unit: 'GB'
                 },
                 yAxis: {
                   type: 'category',
                   data: ['C盘', 'D盘', 'E盘']
                 },
                 series: [
                   {
                     name: 'C盘',
                     names: ['A'],
                     type: 'HBar',
                     data: [143],
                     maxData: [180]
                   },
                   {
                     name: 'D盘',
                     names: ['B'],
                     type: 'HBar',
                     data: [520],
                     maxData: [680]
                   },
                   {
                     name: 'E盘',
                     names: ['C'],
                     type: 'HBar',
                     data: [160],
                     maxData: [450]
                   }
                 ]
               }


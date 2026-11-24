import { Chart as Tcharts } from 'tvision-charts';

const chartDom = document.getElementById('container');
const chart = new Tcharts('HBar', chartDom);

const options = {
                  title: {
                    text: 'CPU监控',
                    show: true
                  },
                  xAxis: {
                    type: 'value',
                    unit: 'GB'
                  },
                  yAxis: {
                    type: 'category',
                    data: ['ins-demo812', 'ins-demo813', 'ins-demo814']
                  },
                  series: [
                    {
                      name: 'CPU利用率1',
                      names: ['A', 'B', 'C'],
                      type: 'HBar',
                      data: [3.766, 10, 20],
                      maxData: [40, 50, 50]
                    },
                    {
                      name: 'CPU利用率2',
                      names: ['D'],
                      type: 'HBar',
                      data: [4.883],
                      maxData: [30]
                    },
                    {
                      name: 'CPU利用率3',
                      names: ['E', 'F'],
                      type: 'HBar',
                      data: [3.11, 6.43],
                      maxData: [20, 60]
                    }
                  ]
                }

chart.setOption(options);


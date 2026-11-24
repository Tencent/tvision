import { Chart as Tcharts } from 'tvision-charts';

const chartDom = document.getElementById('container');
const chart = new Tcharts('bar', chartDom);

const options = {
                  title: {
                    text: '2010-2016一线城市房价情况',
                    show: true
                  },
                  xAxis: [
                    {
                      type: 'value',
                      axisLine: {
                        show: false
                      },
                      axisLabel: {
                        show: true
                      },
                      axisTick: {
                        show: false
                      },
                      splitLine: {
                        show: true
                      }
                    }
                  ],
                  yAxis: {
                    type: 'category',
                    axisLine: {
                      show: true
                    },
                    axisTick: {
                      show: true
                    },
                    splitLine: {
                      show: false
                    },
                    data: ['2016', '2014', '2012', '2010']
                  },
                  series: [
                    {
                      name: '北京',
                      type: 'bar',
                      data: [12103, 16234, 17532, 17826]
                    },
                    {
                      name: '上海',
                      type: 'bar',
                      data: [8653, 13458, 12340, 25643]
                    },
                    {
                      name: '广州',
                      type: 'bar',
                      data: [9621, 12645, 12245, 16530]
                    },
                    {
                      name: '深圳',
                      type: 'bar',
                      data: [12632, 19530, 22345, 31952]
                    }
                  ]
                }

chart.setOption(options);


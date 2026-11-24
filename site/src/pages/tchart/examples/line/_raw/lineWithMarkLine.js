import { Chart as Tcharts } from 'tvision-charts';

const chartDom = document.getElementById('container');
const chart = new Tcharts('line', chartDom);

const options = {
                  title: {
                    text: '深圳一周内AQI指数变化',
                    show: true
                  },
                  xAxis: {
                    type: 'category',
                    boundaryGap: false,
                    data: ['周一', '周二', '周三', '周四', '周五', '周六', '周日']
                  },
                  yAxis: {
                    axisLabel: {
                      inside: false
                    }
                  },
                  series: [
                    {
                      name: 'AQI指数',
                      type: 'line',
                      data: [62, 86, 138, 116, 97, 103, 67],
                      yAxisIndex: 0
                    }
                  ],
                  markLine: {
                    lineStyle: {
                      width: 2,
                      type: 'dashed',
                      opacity: 0.5
                    },
                    data: [
                      {
                        type: 'max',
                        name: '最大值',
                        yAxisIndex: 0
                      }
                    ],
                    precision: 3,
                    label: {}
                  }
                }

chart.setOption(options);


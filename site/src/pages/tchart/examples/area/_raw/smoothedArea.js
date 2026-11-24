import { Chart as Tcharts } from 'tvision-charts';

const chartDom = document.getElementById('container');
const chart = new Tcharts('line', chartDom);

const options = {
                  title: {
                    text: '某游戏app未成年用户使用总时长趋势',
                    show: true
                  },
                  xAxis: {
                    type: 'category',
                    boundaryGap: false,
                    data: ['2022-11', '2022-12', '2023-01', '2023-02', '2023-03', '2023-04']
                  },
                  yAxis: {
                    axisLabel: {
                      inside: false
                    }
                  },
                  series: [
                    {
                      data: [15.3, 16.4, 17.2, 18.6, 18.3, 18.5],
                      type: 'line',
                      name: '时长',
                      smooth: true,
                      areaStyle: {}
                    }
                  ]
                }

chart.setOption(options);


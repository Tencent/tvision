import { Chart as Tcharts } from 'tvision-charts';

const chartDom = document.getElementById('container');
const chart = new Tcharts('line', chartDom);

const options = {
                  title: {
                    text: '中国人口出生情况走势图',
                    show: true
                  },
                  xAxis: {
                    type: 'category',
                    boundaryGap: false,
                    data: ['1950', '1960', '1970', '1980', '1990', '2000', '2010', '2020']
                  },
                  yAxis: {
                    axisLabel: {
                      inside: false,
                      formatter: function formatter(value) {
                                    return value ? `${value}亿` : value;
                                }
                    }
                  },
                  series: [
                    {
                      data: [1395, 1685, 2125, 2645, 3210, 3715, 4158, 4566],
                      type: 'line',
                      name: '出生人口',
                      areaStyle: {}
                    }
                  ]
                }

chart.setOption(options);


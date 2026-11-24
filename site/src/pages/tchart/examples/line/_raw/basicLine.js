import { Chart as Tcharts } from 'tvision-charts';

const chartDom = document.getElementById('container');
const chart = new Tcharts('line', chartDom);

const options = {
                  title: {
                    text: '近12年某国人口趋势',
                    show: true
                  },
                  xAxis: {
                    boundaryGap: false,
                    data: ['2011', '2012', '2013', '2014', '2015', '2016', '2017', '2018', '2019', '2020', '2021', '2022'],
                    axisLabel: {
                      formatter: (value) => `${value}年`
                    }
                  },
                  yAxis: {
                    type: 'value',
                    axisLabel: {
                      formatter: (value) => `${value}万`
                    }
                  },
                  series: [
                    {
                      name: '人口',
                      type: 'line',
                      data: [111899, 136851, 126987, 147553, 167462, 151271, 158411, 140124, 120987, 141260, 121175, 111271]
                    }
                  ]
                }

chart.setOption(options);


import { Chart as Tcharts } from 'tvision-charts';

const chartDom = document.getElementById('container');
const chart = new Tcharts('bar', chartDom);

const options = {
                  title: {
                    text: '最近7天睡眠质量趋势图',
                    show: true
                  },
                  xAxis: {
                    data: ['day1', 'day2', 'day3', 'day4', 'day5', 'day6', 'day7']
                  },
                  yAxis: {
                    type: 'value'
                  },
                  series: [
                    {
                      name: '深睡',
                      type: 'bar',
                      data: [110, 130, 100, 115, 95, 98, 97],
                      stack: 'a',
                      itemStyle: {
                        barBorderWidth: 0.5,
                        barBorderColor: '#fff'
                      }
                    },
                    {
                      name: '潜睡',
                      type: 'bar',
                      data: [263, 298, 310, 360, 410, 398, 956],
                      stack: 'a',
                      itemStyle: {
                        barBorderWidth: 0.5,
                        barBorderColor: '#fff'
                      }
                    },
                    {
                      name: '清醒',
                      type: 'bar',
                      data: [120, 100, 90, 150, 170, 200, 130],
                      stack: 'a',
                      itemStyle: {
                        barBorderWidth: 0.5,
                        barBorderColor: '#fff'
                      }
                    }
                  ]
                }

chart.setOption(options);


import { Chart as Tcharts } from 'tvision-charts';

const chartDom = document.getElementById('container');
const chart = new Tcharts('pie', chartDom);

const options = {
                  title: {
                    text: '中国直播电商行业市场份额占比',
                    show: true
                  },
                  series: [
                    {
                      name: '中国直播电商行业市场份额占比',
                      type: 'pie',
                      itemStyle: {
                        borderWidth: 1,
                        borderColor: '#fff'
                      },
                      radius: ['70%', '90%'],
                      data: [
                        {
                          name: '平台A',
                          value: 39.5
                        },
                        {
                          name: '平台B',
                          value: 30.6
                        },
                        {
                          name: '平台C',
                          value: 29.6
                        },
                        {
                          name: '其他',
                          value: 10.3
                        }
                      ]
                    }
                  ]
                }

chart.setOption(options);


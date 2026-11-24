import { Chart as Tcharts } from 'tvision-charts';

const chartDom = document.getElementById('container');
const chart = new Tcharts('pie', chartDom);

const options = {
                  title: {
                    text: '各浏览器用户使用情况占比',
                    show: true
                  },
                  series: [
                    {
                      name: '各浏览器用户使用情况占比',
                      type: 'pie',
                      roseType: 'area',
                      radius: [0, '90%'],
                      itemStyle: {
                        borderWidth: 1,
                        borderColor: '#fff'
                      },
                      data: [
                        {
                          name: 'IE',
                          value: 26
                        },
                        {
                          name: 'Chrome',
                          value: 22
                        },
                        {
                          name: 'Firefox',
                          value: 15
                        },
                        {
                          name: 'Safari',
                          value: 14
                        },
                        {
                          name: 'Opera',
                          value: 13
                        },
                        {
                          name: 'others',
                          value: 10
                        }
                      ]
                    }
                  ]
                }

chart.setOption(options);


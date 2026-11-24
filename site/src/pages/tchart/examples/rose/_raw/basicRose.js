import { Chart as Tcharts } from 'tvision-charts';

const chartDom = document.getElementById('container');
const chart = new Tcharts('pie', chartDom);

const options = {
                  title: {
                    text: '各国制造指数对比',
                    show: true
                  },
                  series: [
                    {
                      name: '各国制造指数对比',
                      type: 'pie',
                      roseType: 'area',
                      radius: [0, '90%'],
                      data: [
                        {
                          name: '中国',
                          value: 85
                        },
                        {
                          name: '德国',
                          value: 120
                        },
                        {
                          name: '美国',
                          value: 103
                        },
                        {
                          name: '日本',
                          value: 114
                        },
                        {
                          name: '韩国',
                          value: 100
                        },
                        {
                          name: '法国',
                          value: 115
                        },
                        {
                          name: '意大利',
                          value: 113
                        },
                        {
                          name: '荷兰',
                          value: 124
                        },
                        {
                          name: '比利时',
                          value: 120
                        },
                        {
                          name: '英国',
                          value: 110
                        },
                        {
                          name: '加拿大',
                          value: 116
                        },
                        {
                          name: '俄罗斯',
                          value: 92
                        },
                        {
                          name: '墨西哥',
                          value: 89
                        },
                        {
                          name: '印度',
                          value: 88
                        },
                        {
                          name: '瑞士',
                          value: 129
                        },
                        {
                          name: '澳大利亚',
                          value: 133
                        }
                      ]
                    }
                  ]
                }

chart.setOption(options);


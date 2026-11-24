import { Chart as Tcharts } from 'tvision-charts';

const chartDom = document.getElementById('container');
const chart = new Tcharts('pie', chartDom);

const options = {
                  title: {
                    text: '中国茶叶产量结构占比情况（单位：%）',
                    show: true
                  },
                  series: [
                    {
                      name: '中国茶叶产量结构占比情况（单位：%）',
                      type: 'pie',
                      radius: [0, '90%'],
                      data: [
                        {
                          name: '绿茶',
                          value: 62.18
                        },
                        {
                          name: '黑茶',
                          value: 14.3
                        },
                        {
                          name: '红茶',
                          value: 11.6
                        },
                        {
                          name: '乌龙茶',
                          value: 9.45
                        },
                        {
                          name: '白茶',
                          value: 1.82
                        },
                        {
                          name: '黄茶',
                          value: 0.56
                        }
                      ]
                    }
                  ]
                }

chart.setOption(options);


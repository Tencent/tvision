import { Chart as Tcharts } from 'tvision-charts';

const chartDom = document.getElementById('container');
const chart = new Tcharts('pie', chartDom);

const options = {
                  title: {
                    text: '垃圾分类占比',
                    show: true
                  },
                  series: [
                    {
                      name: '垃圾分类占比',
                      type: 'pie',
                      radius: ['70%', '90%'],
                      data: [
                        {
                          name: '纸类',
                          value: 34
                        },
                        {
                          name: '塑料',
                          value: 21
                        },
                        {
                          name: '包装盒',
                          value: 17
                        },
                        {
                          name: '织物',
                          value: 15
                        },
                        {
                          name: '金属',
                          value: 8
                        },
                        {
                          name: '书本',
                          value: 5
                        }
                      ]
                    }
                  ]
                }

chart.setOption(options);


import { Chart as Tcharts } from 'tvision-charts';

const chartDom = document.getElementById('container');
const chart = new Tcharts('liquidFill', chartDom);

const options = {
                  title: {
                    text: 'CPU资源使用率',
                    show: true
                  },
                  series: [
                    {
                      name: 'CPU资源使用率',
                      type: 'liquidFill',
                      data: [
                        {
                          value: 0.85
                        },
                        {
                          value: 0.8
                        },
                        {
                          value: 0.73
                        }
                      ]
                    }
                  ]
                }

chart.setOption(options);


import { Chart as Tcharts } from 'tvision-charts';

const chartDom = document.getElementById('container');
const chart = new Tcharts('gauge', chartDom);

const options = {
                  title: {
                    text: '注册人数目标',
                    show: true
                  },
                  series: [
                    {
                      name: '注册人数目标',
                      type: 'gauge',
                      min: 0,
                      max: 100,
                      detail: {
                        show: true,
                        unit: '%'
                      },
                      data: [
                        {
                          name: '注册用户',
                          value: 7
                        }
                      ]
                    }
                  ]
                }

chart.setOption(options);


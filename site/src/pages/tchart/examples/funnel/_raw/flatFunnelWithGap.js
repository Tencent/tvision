import { Chart as Tcharts } from 'tvision-charts';

const chartDom = document.getElementById('container');
const chart = new Tcharts('funnel', chartDom);

const options = {
                  title: {
                    text: '展厅销售分析',
                    show: true
                  },
                  series: [
                    {
                      name: '展厅销售分析',
                      type: 'funnel',
                      min: 11253,
                      max: 100000,
                      minSize: '7%',
                      gap: -4,
                      data: [
                        {
                          name: '展厅自然进店量',
                          value: 100000
                        },
                        {
                          name: '留档量',
                          value: 42561
                        },
                        {
                          name: '成交量',
                          value: 11253
                        }
                      ]
                    }
                  ]
                }

chart.setOption(options);


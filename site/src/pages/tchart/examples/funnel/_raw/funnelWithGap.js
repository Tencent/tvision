import { Chart as Tcharts } from 'tvision-charts';

const chartDom = document.getElementById('container');
const chart = new Tcharts('funnel', chartDom);

const options = {
                  title: {
                    text: 'HR招聘数据分析',
                    show: true
                  },
                  series: [
                    {
                      name: 'HR招聘数据分析',
                      type: 'funnel',
                      min: 0,
                      max: 1500,
                      gap: -4,
                      data: [
                        {
                          name: '简历数量',
                          value: 1500
                        },
                        {
                          name: '建立筛选',
                          value: 1200
                        },
                        {
                          name: '初试人数',
                          value: 800
                        },
                        {
                          name: '复试人数',
                          value: 600
                        },
                        {
                          name: '录用人数',
                          value: 300
                        },
                        {
                          name: '入职人数',
                          value: 100
                        }
                      ]
                    }
                  ]
                }

chart.setOption(options);


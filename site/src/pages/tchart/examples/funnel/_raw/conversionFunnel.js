import { Chart as Tcharts } from 'tvision-charts';

const chartDom = document.getElementById('container');
const chart = new Tcharts('funnel', chartDom);

const options = {
                  title: {
                    text: '用户直播购物消费分析',
                    show: true
                  },
                  series: [
                    {
                      type: 'funnel',
                      sort: 'descending',
                      gap: -4,
                      conversion: {
                        show: true,
                        labelLine: {
                          show: true
                        }
                      },
                      label: {
                        show: true,
                        position: 'inside'
                      },
                      data: [
                        {
                          name: '激活注册APP',
                          value: 100
                        },
                        {
                          name: '注册账号',
                          value: 85
                        },
                        {
                          name: '进入直播间',
                          value: 70
                        },
                        {
                          name: '开始互动',
                          value: 45
                        },
                        {
                          name: '购买礼物',
                          value: 21
                        }
                      ]
                    }
                  ]
                }

chart.setOption(options);


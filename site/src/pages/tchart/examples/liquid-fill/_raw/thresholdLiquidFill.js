import { Chart as Tcharts } from 'tvision-charts';

const chartDom = document.getElementById('container');
const chart = new Tcharts('liquidFill', chartDom);

const options = {
                  title: {
                    text: '服务器CPU占用率',
                    show: true
                  },
                  series: [
                    {
                      name: '占用率',
                      type: 'liquidFill',
                      data: [
                        {
                          value: 0.2,
                          itemStyle: {
                            normal: {
                              color: '#2BA471'
                            }
                          }
                        }
                      ],
                      outline: {
                        show: true,
                        itemStyle: {
                          borderColor: '#2BA471'
                        }
                      }
                    }
                  ]
                }

chart.setOption(options);


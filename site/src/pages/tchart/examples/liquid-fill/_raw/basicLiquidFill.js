import { Chart as Tcharts } from 'tvision-charts';

const chartDom = document.getElementById('container');
const chart = new Tcharts('liquidFill', chartDom);

const options = {
                  title: {
                    text: '内容种草对用户行为影响力',
                    show: true
                  },
                  series: [
                    {
                      name: '内容种草对用户行为影响力',
                      type: 'liquidFill',
                      data: [0.6532]
                    }
                  ]
                }

chart.setOption(options);


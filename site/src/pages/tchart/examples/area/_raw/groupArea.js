import { Chart as Tcharts } from 'tvision-charts';

const chartDom = document.getElementById('container');
const chart = new Tcharts('line', chartDom);

const options = {
                  xAxis: {
                    type: 'category',
                    boundaryGap: false,
                    data: ['2017', '2018', '2019', '2020', '2021', '2022']
                  },
                  yAxis: {
                    axisLabel: {
                      inside: false
                    }
                  },
                  title: {
                    show: true,
                    text: '2017-2022机器人、传感器市场规模'
                  },
                  series: [
                    {
                      data: [448, 532, 942, 813, 921, 1122],
                      type: 'line',
                      name: '机器人',
                      areaStyle: {}
                    },
                    {
                      data: [428, 898, 862, 1103, 997, 1022],
                      type: 'line',
                      name: '传感器',
                      areaStyle: {}
                    }
                  ]
                }

chart.setOption(options);


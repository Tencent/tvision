import { Chart as Tcharts } from 'tvision-charts';

const chartDom = document.getElementById('container');
const chart = new Tcharts('bar', chartDom);

const options = {
                  title: {
                    text: '2022年中国GDP top10',
                    show: true
                  },
                  xAxis: {
                    type: 'category',
                    data: ['广东', '江苏', '山东', '浙江', '河南', '四川', '湖北', '福建', '湖南', '安徽']
                  },
                  yAxis: {
                    type: 'value'
                  },
                  series: [
                    {
                      name: 'GDP（亿元）',
                      type: 'bar',
                      barWidth: 10,
                      data: [129118.58, 122875.6, 87435, 77715, 61345.05, 56749.8, 53734.92, 53109.85, 48670.37, 45045]
                    }
                  ]
                }

chart.setOption(options);


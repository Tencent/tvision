import { Chart as Tcharts } from 'tvision-charts';

const chartDom = document.getElementById('container');
const chart = new Tcharts('line', chartDom);

const options = {
                  title: {
                    text: '某书店网销书籍趋势',
                    show: true
                  },
                  xAxis: {
                    boundaryGap: false,
                    data: ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月']
                  },
                  yAxis: {
                    type: 'value'
                  },
                  series: [
                    {
                      name: '销量',
                      type: 'line',
                      smooth: true,
                      data: [422, 856, 616, 799, 774, 1125, 852, 963, 863, 921]
                    }
                  ]
                }

chart.setOption(options);


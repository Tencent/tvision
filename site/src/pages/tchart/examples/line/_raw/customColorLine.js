import { Chart as Tcharts } from 'tvision-charts';

const chartDom = document.getElementById('container');
const chart = new Tcharts('line', chartDom);

const options = {
                  title: {
                    text: '百事可乐vs芬达营收对比',
                    show: true
                  },
                  xAxis: {
                    boundaryGap: false,
                    data: [2016, 2017, 2018, 2019, 2020, 2021]
                  },
                  yAxis: {
                    title: {
                      show: true,
                      text: '营业收入(亿美元)'
                    }
                  },
                  series: [
                    {
                      name: '百事可乐',
                      type: 'line',
                      data: [628, 635, 647, 672, 704, 795],
                      color: '#1D7DDB'
                    },
                    {
                      name: '芬达',
                      type: 'line',
                      data: [419, 354, 319, 373, 330, 387],
                      color: '#F49C0F'
                    }
                  ],
                  symbol: {
                    radius: 5,
                    color: '#ffffff',
                    lineWidth: 3
                  }
                }

chart.setOption(options);


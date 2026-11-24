import { Chart as Tcharts } from 'tvision-charts';

const chartDom = document.getElementById('container');
const chart = new Tcharts('bar', chartDom);

const options = {
                  title: {
                    text: '国内新能源Top10汽车品牌销售趋势',
                    show: true
                  },
                  xAxis: {
                    boundaryGap: true,
                    axisLabel: {
                      inside: false
                    },
                    type: 'category',
                    data: ['比亚迪', '大众', '丰田', '本田', '长安', '吉利', '五菱汽车', '日产', '奔驰', '宝马'],
                    axisTick: {
                      alignWithLabel: true
                    }
                  },
                  yAxis: {
                    type: 'value'
                  },
                  series: [
                    {
                      name: '月销量',
                      type: 'bar',
                      data: [169337, 132160, 116895, 73456, 72241, 67175, 65513, 50093, 49412, 49340]
                    }
                  ]
                }

chart.setOption(options);


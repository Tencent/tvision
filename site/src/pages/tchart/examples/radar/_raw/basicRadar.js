import { Chart as Tcharts } from 'tvision-charts';

const chartDom = document.getElementById('container');
const chart = new Tcharts('radar', chartDom);

const options = {
                  title: {
                    text: '不同大学的综合水平',
                    show: true
                  },
                  radar: {
                    indicator: [
                      {
                        name: '科研成果',
                        max: 100
                      },
                      {
                        name: '师资力量',
                        max: 100
                      },
                      {
                        name: '社会评价',
                        max: 100
                      },
                      {
                        name: '地理位置',
                        max: 100
                      },
                      {
                        name: '学生规模',
                        max: 100
                      },
                      {
                        name: '就业水平',
                        max: 100
                      }
                    ]
                  },
                  series: [
                    {
                      name: '不同大学的综合水平',
                      type: 'radar',
                      data: [
                        {
                          value: [96, 100, 95, 76, 100, 66],
                          name: 'A大学'
                        },
                        {
                          value: [93, 86, 72, 66, 59, 89],
                          name: 'B大学'
                        },
                        {
                          value: [65, 69, 64, 73, 69, 63],
                          name: 'C大学'
                        },
                        {
                          value: [62, 54, 63, 71, 65, 82],
                          name: 'D大学'
                        },
                        {
                          value: [70, 66, 70, 90, 82, 64],
                          name: 'E大学'
                        }
                      ]
                    }
                  ]
                }

chart.setOption(options);


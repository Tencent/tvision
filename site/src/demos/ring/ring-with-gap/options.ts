export function createOptions () {
  return {
    animation: true,
    title: {
      text: '中国直播电商行业市场份额占比',
      show: true
    },
    series: [
      {
        name: '中国直播电商行业市场份额占比',
        type: 'pie',
        itemStyle: {
          borderWidth: 1,
          borderColor: '#fff'
        },
        radius: ['70%', '90%'],
        data: [
          {
            name: '平台A',
            value: 39.5
          },
          {
            name: '平台B',
            value: 30.6
          },
          {
            name: '平台C',
            value: 29.6
          },
          {
            name: '其他',
            value: 10.3
          }
        ]
      }
    ],
    grid: {
      top: 0,
      bottom: 0,
      left: 0,
      right: 0
    }
  }
}

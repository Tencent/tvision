export function createOptions () {
  return {
    animation: true,
    title: {
      text: '各月收支情况',
      show: true
    },
    xAxis: {
      type: 'category',
      axisLabel: {
        inside: false
      },
      axisTick: {
        alignWithLabel: true
      },
      data: ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月']
    },
    yAxis: {
      type: 'value',
      min: -150,
      max: 150,
      interval: 75,
      title: {
        text: '金额（万元）'
      },
      axisLabel: {
        formatter: (value) => `${Math.abs(value)}`
      }
    },
    series: [
      {
        name: '支出',
        type: 'bar',
        stack: 'total',
        data: [-60, -100, -70, -110, -65, -105, -75, -115, -70, -105]
      },
      {
        name: '收入',
        type: 'bar',
        stack: 'total',
        data: [80, 90, 70, 100, 85, 95, 75, 105, 80, 100]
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

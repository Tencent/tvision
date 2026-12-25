export function createOptions () {
  return {
    animation: true,
    title: {
      text: '各品类收支情况',
      show: true
    },
    xAxis: [
      {
        type: 'value',
        min: -150,
        max: 150,
        interval: 50,
        axisLine: {
          show: false
        },
        axisLabel: {
          show: true,
          formatter: (value) => `${Math.abs(value)}`
        },
        axisTick: {
          show: false
        },
        splitLine: {
          show: true
        }
      }
    ],
    yAxis: {
      type: 'category',
      title: {
        text: '品类（万元）'
      },
      axisLine: {
        show: true
      },
      axisLabel: {},
      axisTick: {
        show: true
      },
      splitLine: {
        show: false
      },
      data: ['母婴', '家电', '食品', '美妆', '服饰']
    },
    series: [
      {
        name: '支出',
        type: 'bar',
        stack: 'total',
        data: [-85, -65, -130, -105, -140]
      },
      {
        name: '收入',
        type: 'bar',
        stack: 'total',
        data: [90, 65, 120, 100, 150]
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

export function createOptions () {
  return {
    animation: true,
    title: {
      text: 'CPU资源使用率',
      show: true
    },
    series: [
      {
        name: 'CPU资源使用率',
        type: 'liquidFill',
        data: [
          {
            value: 0.85
          },
          {
            value: 0.8
          },
          {
            value: 0.73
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

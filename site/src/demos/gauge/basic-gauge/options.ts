export function createOptions () {
  return {
    animation: true,
    title: {
      text: '注册人数目标',
      show: true
    },
    series: [
      {
        name: '注册人数目标',
        type: 'gauge',
        min: 0,
        max: 100,
        detail: {
          show: true,
          unit: '%'
        },
        data: [
          {
            name: '注册用户',
            value: 7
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

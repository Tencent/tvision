export function createOptions () {
  return {
    animation: true,
    title: {
      text: '服务器CPU占用率',
      show: true
    },
    series: [
      {
        name: '占用率',
        type: 'liquidFill',
        data: [
          {
            value: 0.2,
            itemStyle: {
              normal: {
                color: '#2BA471'
              }
            }
          }
        ],
        outline: {
          show: true,
          itemStyle: {
            borderColor: '#2BA471'
          }
        }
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

export function createOptions () {
  return {
    animation: true,
    title: {
      text: '某游戏app未成年用户使用总时长趋势',
      show: true
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: ['2022-11', '2022-12', '2023-01', '2023-02', '2023-03', '2023-04']
    },
    yAxis: {
      axisLabel: {
        inside: false
      }
    },
    series: [
      {
        data: [15.3, 16.4, 17.2, 18.6, 18.3, 18.5],
        type: 'line',
        name: '时长',
        smooth: true,
        areaStyle: {}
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

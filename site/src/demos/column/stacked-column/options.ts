export function createOptions (theme = 'tvision') {
  const barBorderColor = theme === 'tvision.dark' ? '#242424' : '#fff'

  return {
    animation: true,
    title: {
      text: '最近7天睡眠质量趋势图',
      show: true
    },
    xAxis: {
      data: ['day1', 'day2', 'day3', 'day4', 'day5', 'day6', 'day7']
    },
    yAxis: {
      type: 'value'
    },
    series: [
      {
        name: '深睡',
        type: 'bar',
        data: [110, 130, 100, 115, 95, 98, 97],
        stack: 'a',
        itemStyle: {
          barBorderWidth: 0.5,
          barBorderColor
        }
      },
      {
        name: '潜睡',
        type: 'bar',
        data: [263, 298, 310, 360, 410, 398, 956],
        stack: 'a',
        itemStyle: {
          barBorderWidth: 0.5,
          barBorderColor
        }
      },
      {
        name: '清醒',
        type: 'bar',
        data: [120, 100, 90, 150, 170, 200, 130],
        stack: 'a',
        itemStyle: {
          barBorderWidth: 0.5,
          barBorderColor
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

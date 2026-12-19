import { COLOR_SERIE_1 as LIGHT_COLOR } from 'tvision-token/esm/light'
import { COLOR_SERIE_1 as DARK_COLOR } from 'tvision-token/esm/dark'

export function createOptions (theme = 'tvision') {
  const barColor = theme === 'tvision.dark' ? DARK_COLOR : LIGHT_COLOR

  return {
    animation: true,
    title: {
      text: '各任务执行周期',
      show: true
    },
    tooltip: {
      formatter: (params) => {
        if (!params[1]) {
          return ''
        }
        const tar = params[1]
        return [
          tar.marker,
          `<span style="vertical-align:middle;">${tar.name}</span>`,
          `<span style="margin-left: 16px;vertical-align:middle;font-weight:700;">${tar.value}天</span>`
        ].join('')
      }
    },
    xAxis: {
      type: 'category',
      axisLabel: {
        inside: false
      },
      axisTick: {
        alignWithLabel: true
      },
      data: ['任务1', '任务2', '任务3', '任务4', '任务5', '任务6', '任务7', '任务8', '任务9', '任务10']
    },
    yAxis: {
      type: 'value',
      min: 0,
      max: 100,
      interval: 25,
      title: {
        text: '周期（天）'
      }
    },
    legend: {
      show: false
    },
    series: [
      {
        name: '开始时间',
        type: 'bar',
        stack: 'range',
        barWidth: '40%',
        itemStyle: {
          color: 'rgba(0,0,0,0)'
        },
        data: [20, 30, 25, 40, 55, 35, 30, 10, 35, 25]
      },
      {
        name: '持续时间',
        type: 'bar',
        stack: 'range',
        barWidth: '40%',
        itemStyle: {
          color: barColor
        },
        data: [30, 40, 25, 35, 25, 35, 20, 40, 15, 35]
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

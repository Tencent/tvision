import { COLOR_SERIE_1 as LIGHT_COLOR } from 'tvision-token/esm/light'
import { COLOR_SERIE_1 as DARK_COLOR } from 'tvision-token/esm/dark'

export function createOptions (theme = 'tvision') {
  const barColor = theme === 'tvision.dark' ? DARK_COLOR : LIGHT_COLOR

  return {
    animation: true,
    title: {
      text: '产品迭代排期',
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
          `<span style="margin-left: 16px;vertical-align:middle;font-weight:700;">${tar.value}个月</span>`
        ].join('')
      }
    },
    xAxis: [
      {
        type: 'value',
        min: 0,
        max: 10,
        interval: 2,
        axisLine: {
          show: false
        },
        axisLabel: {
          show: true,
          formatter: (value) => `${value}月`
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
        text: '阶段（月）'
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
      data: ['需求评审', '交互设计', '研发联调', '测试验收', '上线发布']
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
        data: [0, 1, 2, 5, 7]
      },
      {
        name: '持续时间',
        type: 'bar',
        stack: 'range',
        barWidth: '40%',
        itemStyle: {
          color: barColor
        },
        data: [2, 2, 4, 3, 3]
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

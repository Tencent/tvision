// 返回默认的暗黑主题配置
export default () => ({
  title: {
    textStyle: {
      color: 'rgba(255, 255, 255, 0.9)'
    }
  },
  tooltip: {
    styles: {
      backgroundColor: 'rgba(24, 24, 24, 0.95)',
      boxShadow: '0 3px 14px 2px rgba(0, 0, 0, 0.05), 0 8px 10px 1px rgba(0, 0, 0, 0.06), 0 5px 5px -3px rgba(0, 0, 0, 0.1)',
      borderWidth: '0px',
      borderColor: 'rgba(255, 255, 255, 0.15)',
      borderRadius: '4px',
      color: 'rgba(255, 255, 255, 0.6)',
      font: '12px/20px -apple-system,BlinkMacSystemFont,Segoe UI,Roboto,Hiragino Sans GB,Microsoft YaHei UI,Microsoft YaHei,Source Han Sans CN,sans-serif,Apple Color Emoji,Segoe UI Emoji,Segoe UI Symbol',
      padding: '16px 16px 16px 16px',
      display: 'block'
    },
    axisPointer: {
      shadowStyle: {
        opacity: 1,
        color: 'rgba(255, 255, 255, 0.05)',
        shadowBlur: 0,
        shadowOffsetX: 0,
        shadowOffsetY: 0
      },
      lineStyle: {
        opacity: 1,
        color: 'rgba(255, 255, 255, 0.2)',
        shadowBlur: 0,
        shadowOffsetX: 0,
        shadowOffsetY: 0,
        width: 1
      }
    },
    formatter: function (params) {
      // 支持 tooltip 的图表类型
      const SERIES_WITH_TOOLTIP = [
        'pie', // 饼图
        'line', // 折线图
        'bar', // 柱状图
        'heatMap', // 热力图
        'flame', // 火焰图
        'map', // 地图
        'funnel', // 地图
        'swimLane', // 泳道图（待优化）
        'wordcloud' // 词云
      ]
      const legalSeries = params?.filter?.(({ seriesType }) => SERIES_WITH_TOOLTIP.includes(seriesType)) || []
      let header = ''
      let list = []
      if (!legalSeries.length) return ''
      if (legalSeries.length === 1) {
        const [param] = legalSeries
        if (Array.isArray(param.name)) {
          header = param.seriesName
          list = param.name.map((name, index) => [
            param.marker[index],
            name,
            `<span style="vertical-align:middle;font-weight: 700;padding-left:16px;">${param.value[index]}<span>`
          ])
        } else {
          const value = `${param.value}${param.percent ? ` (${param.percent}%)` : ''}`
          list.push([
            param.marker,
            param.name,
            `<span style="vertical-align:middle;font-weight: 700;padding-left:16px;">${value}<span>`
          ])
        }
      } else {
        const [firstParam] = legalSeries
        header = firstParam.name
        list = legalSeries.map((param) => {
          const value = `${param.value}${param.percent ? ` (${param.percent}%)` : ''}`
          return [
            param.marker,
            param.seriesName,
            `<span style="vertical-align:middle;font-weight: 700;padding-left:16px;">${value}<span>`
          ]
        })
      }
      const thead = header
        ? `<tr style="color:rgba(255, 255, 255, 0.9);font-weight:600;line-height:1;font-size:14px;">
      <td colspan="${list[0]?.length || 0}" style="padding-bottom:12px">
        <span style="vertical-align:middle;">${header}</span>
      </td>
    </tr>`
        : ''
      const tbody = list.map((data, index) => {
        if (typeof data === 'string') {
          return data
        }
        if (!data.length) return ''
        const paddingTop = index > 0 ? 8 : 0
        const value = data.pop() // 最后一个固定为value
        return `<tr style="font-size:12px;line-height:1;color:rgba(255, 255, 255, 0.6);vertical-align:bottom;">
      ${data.map(item => `<td style="vertical-align:middle;padding-top:${paddingTop}px">
        <span style="vertical-align:middle;">${item}</span>
      </td>`).join('')}
      <td style="vertical-align:middle;padding-top:${paddingTop}px;color:rgba(255, 255, 255, 0.6)">
        <span style="vertical-align:middle;font-weight:700;padding-left:16px;">${value}<span>
      </td>
    </tr>`
      }).join('')
      const content = `${thead}${tbody}`
      return content
        ? `<table style="font-family:-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,Hiragino Sans GB,Microsoft YaHei UI,Microsoft YaHei,Source Han Sans CN,sans-serif,Apple Color Emoji,Segoe UI Emoji,Segoe UI Symbol;border-collapse:collapse;">
      <tbody>
        ${content}
      </tbody>
    </table>`
        : ''
    }
  },
  xAxis: {
    show: true,
    type: 'category',
    axisLine: {
      lineStyle: {
        color: 'rgba(255, 255, 255, 0.25)',
        width: 1,
        type: 'solid'
      }
    },
    axisTick: {
      lineStyle: {
        color: 'rgba(255, 255, 255, 0.25)',
        width: 1
      }
    },
    axisLabel: {
      color: 'rgba(255, 255, 255, 0.6)'
    },
    splitLine: { lineStyle: { color: ['rgba(255, 255, 255, 0.1)'], type: 'solid' } }
  },
  yAxis: {
    show: true,
    type: 'value',
    axisLine: {
      lineStyle: {
        color: 'rgba(255, 255, 255, 0.25)', width: 1, type: 'solid'
      }
    },
    axisTick: {
      lineStyle: {
        color: 'rgba(255, 255, 255, 0.25)',
        width: 1
      }
    },
    axisLabel: { color: 'rgba(255, 255, 255, 0.4)' },
    splitLine: { lineStyle: { color: ['rgba(255, 255, 255, 0.1)'], type: 'solid' } }
  },
  legend: {
    icon: 'rect',
    inactiveColor: 'rgba(255, 255, 255, 0.26)',
    textStyle: { color: 'rgba(255, 255, 255, 0.6)' }
  },
  series: {
    label: {
      fontSize: 12,
      lineHeight: 20,
      color: 'rgba(255, 255, 255, 0.6)',
      textBorderColor: 'rgba(36, 36, 36, 1)'
    }
  },
  chartSeries: {
    gauge: {
      background: 'rgba(24, 24, 24, 0.95)',
      axisLabel: { color: 'rgba(255, 255, 255, 0.6)' },
      title: { color: 'rgba(255, 255, 255, 0.6)' }
    },
    liquidFill: { label: { formatters: {} } },
    funnel: {
      conversion: {
        label: { color: 'rgba(255, 255, 255, 0.6)' },
        labelLine: { lineStyle: { color: 'rgba(255, 255, 255, 0.25)' } }
      }
    },
    pie: {
      label: { formatters: {} },
      labelLine: { normal: { lineStyle: { color: 'rgba(255, 255, 255, 0.2)' } } }
    }
  },
  customs: {
    radar: {
      radar: {
        // radius: '64%',
        name: { textStyle: { color: 'rgba(255, 255, 255, 0.6)', fontSize: 12, lineHeight: 20 } },
        splitLine: { lineStyle: { width: 1, color: 'rgba(255, 255, 255, 0.1)' } },
        splitArea: { show: false, areaStyle: { color: ['#242424', '#282828'] } },
        axisLine: { lineStyle: { color: 'rgba(255, 255, 255, 0.1)' } },
        lineStyle: { width: 3 }
      },
      tooltip: {
        formatter: function (params) {
          const legalSeries = params?.filter?.(({ seriesType }) => seriesType === 'radar') || []
          if (!legalSeries.length) return ''
          const header = `${legalSeries[0].marker}${legalSeries[0].seriesName}`
          const list = legalSeries.map(param => [
            param.label,
            param.value
          ])
          const thead = header
            ? `<tr style="color:rgba(255, 255, 255, 0.9);font-weight:600;line-height:1;font-size:14px;">
          <td colspan="${list[0]?.length || 0}" style="padding-bottom:12px">
            <span style="vertical-align:middle;">${header}</span>
          </td>
        </tr>`
            : ''
          const tbody = list.map((data, index) => {
            if (typeof data === 'string') {
              return data
            }
            if (!data.length) return ''
            const paddingTop = index > 0 ? 8 : 0
            const value = data.pop() // 最后一个固定为value
            return `<tr style="font-size:12px;line-height:1;color:rgba(255, 255, 255, 0.6);vertical-align:bottom;">
          ${data.map(item => `<td style="vertical-align:middle;padding-top:${paddingTop}px">
            <span style="vertical-align:middle;">${item}</span>
          </td>`).join('')}
          <td style="vertical-align:middle;padding-top:${paddingTop}px;color:rgba(255, 255, 255, 0.6)">
            <span style="vertical-align:middle;font-weight:700;padding-left:16px;">${value}<span>
          </td>
        </tr>`
          }).join('')
          const content = `${thead}${tbody}`
          return content
            ? `<table style="font-family:-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,Hiragino Sans GB,Microsoft YaHei UI,Microsoft YaHei,Source Han Sans CN,sans-serif,Apple Color Emoji,Segoe UI Emoji,Segoe UI Symbol;border-collapse:collapse;">
          <tbody>
            ${content}
          </tbody>
        </table>`
            : ''
        }
      }
    },
    hbar: { xAxis: { axisLine: { lineStyle: { color: 'rgba(255, 255, 255, 0.1)' } }, axisLabel: { color: 'rgba(255, 255, 255, 0.4)' } }, tooltip: {} },
    funnel: {
      tooltip: {
        formatter: function (params) {
          const legalSeries = params?.filter?.(({ seriesType }) => seriesType === 'funnel') || []
          const [param] = legalSeries
          const header = ''
          const list = []
          const value = `${param.value}${param.percent ? ` (${param.percent}%)` : ''}`
          list.push([
            param.marker,
            param.name,
            `<span style="vertical-align:middle;font-weight: 700;padding-left:16px;">${value}<span>`
          ])
          const thead = header
            ? `<tr style="color:rgba(255, 255, 255, 0.9);font-weight:600;line-height:1;font-size:14px;">
        <td colspan="${list[0]?.length || 0}" style="padding-bottom:12px">
          <span style="vertical-align:middle;">${header}</span>
        </td>
      </tr>`
            : ''
          const tbody = list.map((data, index) => {
            if (typeof data === 'string') {
              return data
            }
            if (!data.length) return ''
            const paddingTop = index > 0 ? 8 : 0
            const value = data.pop() // 最后一个固定为value
            return `<tr style="font-size:12px;line-height:1;color:rgba(255, 255, 255, 0.6);vertical-align:bottom;">
        ${data.map(item => `<td style="vertical-align:middle;padding-top:${paddingTop}px">
          <span style="vertical-align:middle;">${item}</span>
        </td>`).join('')}
        <td style="vertical-align:middle;padding-top:${paddingTop}px;color:rgba(255, 255, 255, 0.6)">
          <span style="vertical-align:middle;font-weight:700;padding-left:16px;">${value}<span>
        </td>
      </tr>`
          }).join('')
          const content = `${thead}${tbody}`
          return content
            ? `<table style="font-family:-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,Hiragino Sans GB,Microsoft YaHei UI,Microsoft YaHei,Source Han Sans CN,sans-serif,Apple Color Emoji,Segoe UI Emoji,Segoe UI Symbol;border-collapse:collapse;">
        <tbody>
          ${content}
        </tbody>
      </table>`
            : ''
        }
      }
    },
    pie: {
      tooltip: {
        formatter: function (params) {
          const legalSeries = params?.filter?.(({ seriesType }) => seriesType === 'pie') || []
          const [param] = legalSeries
          let header = ''
          let list = []
          if (param.merged) {
            header = param.name || ''
            list = param.merged.map((data) => {
              const value = `${data.value}${data.percent ? ` (${data.percent}%)` : ''}`
              return [
                `<span style="display:inline-block;vertical-align:middle;background-color:${data.color};width:8px;height:8px;border-radius:8px;margin-right:8px"></span>`,
                data.name,
                `<span style="vertical-align:middle;font-weight: 700;padding-left:16px;">${value}<span>`
              ]
            })
          } else {
            const value = `${param.value}${param.percent ? ` (${param.percent}%)` : ''}`
            list.push([
              param.marker,
              param.name,
              `<span style="vertical-align:middle;font-weight: 700;padding-left:16px;">${value}<span>`
            ])
          }
          const thead = header
            ? `<tr style="color:rgba(255, 255, 255, 0.9);font-weight:600;line-height:1;font-size:14px;">
        <td colspan="${list[0]?.length || 0}" style="padding-bottom:12px">
          <span style="vertical-align:middle;">${header}</span>
        </td>
      </tr>`
            : ''
          const tbody = list.map((data, index) => {
            if (typeof data === 'string') {
              return data
            }
            if (!data.length) return ''
            const paddingTop = index > 0 ? 8 : 0
            const value = data.pop() // 最后一个固定为value
            return `<tr style="font-size:12px;line-height:1;color:rgba(255, 255, 255, 0.6);vertical-align:bottom;">
        ${data.map(item => `<td style="vertical-align:middle;padding-top:${paddingTop}px">
          <span style="vertical-align:middle;">${item}</span>
        </td>`).join('')}
        <td style="vertical-align:middle;padding-top:${paddingTop}px;color:rgba(255, 255, 255, 0.6)">
          <span style="vertical-align:middle;font-weight:700;padding-left:16px;">${value}<span>
        </td>
      </tr>`
          }).join('')
          const content = `${thead}${tbody}`
          return content
            ? `<table style="font-family:-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,Hiragino Sans GB,Microsoft YaHei UI,Microsoft YaHei,Source Han Sans CN,sans-serif,Apple Color Emoji,Segoe UI Emoji,Segoe UI Symbol;border-collapse:collapse;">
        <tbody>
          ${content}
        </tbody>
      </table>`
            : ''
        }
      }
    }
  }
})

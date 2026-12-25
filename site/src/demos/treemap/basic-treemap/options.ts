export function createOptions () {
  return {
    animation: true,
    title: {
      text: '各渠道访问量分布（单位：万次）',
      show: true
    },
    series: [
      {
        name: '各渠道访问量',
        type: 'treemap',
        data: [
          {
            name: '直接访问',
            value: 1860
          },
          {
            name: '搜索引擎',
            value: 1420
          },
          {
            name: '社交媒体',
            value: 760
          },
          {
            name: '外部链接',
            value: 430
          },
          {
            name: '邮件营销',
            value: 210
          },
          {
            name: '联盟推广',
            value: 120
          },
          {
            name: '其他',
            value: 60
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

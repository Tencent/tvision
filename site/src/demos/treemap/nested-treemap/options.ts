export function createOptions () {
  return {
    animation: true,
    title: {
      text: '磁盘空间占用情况（单位：GB）',
      show: true
    },
    series: [
      {
        name: '磁盘空间占用',
        type: 'treemap',
        data: [
          {
            name: '用户文件',
            children: [
              {
                name: '图片',
                value: 124
              },
              {
                name: '文档',
                value: 96
              },
              {
                name: '视频',
                value: 78
              },
              {
                name: '音乐',
                value: 44
              }
            ]
          },
          {
            name: '应用程序',
            children: [
              {
                name: '开发工具',
                children: [
                  {
                    name: 'IDE',
                    value: 72
                  },
                  {
                    name: '数据库',
                    value: 36
                  },
                  {
                    name: '命令行工具',
                    value: 20
                  }
                ]
              },
              {
                name: '办公软件',
                value: 86
              },
              {
                name: '浏览器',
                value: 42
              },
              {
                name: '设计工具',
                value: 30
              }
            ]
          },
          {
            name: '系统文件',
            value: 268
          },
          {
            name: '缓存与临时文件',
            children: [
              {
                name: '应用缓存',
                value: 52
              },
              {
                name: '日志文件',
                value: 22
              }
            ]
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

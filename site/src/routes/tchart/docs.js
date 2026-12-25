export default (prefix) => {
  const _ = path => prefix ? `${prefix}/${path}` : path

  return {
    title: '桌面图表库',
    // url: 'tchart/docs',
    option: [
      {
        path: _('docs/option'),
        redirect: _('docs/option/title')
      },
      {
        name: 'Title',
        title: 'Title 标题',
        path: _('docs/option/title'),
        meta: {
          documentTitle: 'Title - TVision',
          title: 'Title',
          desc: '图表标题'
        },
        component: () => import('@/pages/tchart/docs/option/title.md')
      },
      {
        name: 'Legend',
        title: 'Legend 图例',
        path: _('docs/option/legend'),
        meta: {
          documentTitle: 'Legend - TVision',
          title: 'Legend',
          desc: '图例组件'
        },
        component: () => import('@/pages/tchart/docs/option/legend.md')
      },
      {
        name: 'Grid',
        title: 'Grid 图表区域',
        path: _('docs/option/grid'),
        meta: {
          documentTitle: 'Grid - TVision',
          title: 'Grid',
          desc: '直角坐标系图表的绘制区域。 坐标系、图例、标题等组件都在这个区域计算绘制'
        },
        component: () => import('@/pages/tchart/docs/option/grid.md')
      },
      {
        name: 'XAxis',
        title: 'XAxis X坐标轴',
        path: _('docs/option/xAxis'),
        meta: {
          documentTitle: 'XAxis - TVision',
          title: 'XAxis',
          desc: '图表库的 xAxis 是一种水平的坐标轴，用于显示图表中的类别、数据点或时间序列等信息。'
        },
        component: () => import('@/pages/tchart/docs/option/xAxis.md')
      },
      {
        name: 'YAxis',
        title: 'YAxis Y坐标轴',
        path: _('docs/option/yAxis'),
        meta: {
          documentTitle: 'YAxis - TVision',
          title: 'YAxis',
          desc: '图表库的 yAxis 是一种垂直的坐标轴，用于表示数据值或特定度量的范围。'
        },
        component: () => import('@/pages/tchart/docs/option/yAxis.md')
      },
      {
        name: 'Radar',
        title: 'Radar 雷达图坐标系组件',
        path: _('docs/option/radar'),
        meta: {
          documentTitle: 'Radar - TVision',
          title: 'Radar',
          desc: '雷达图坐标系组件'
        },
        component: () => import('@/pages/tchart/docs/option/radar.md')
      },
      {
        name: 'Toolbox',
        title: 'Toolbox 工具栏',
        path: _('docs/option/toolbox'),
        meta: {
          documentTitle: 'Toolbox - TVision',
          title: 'Toolbox',
          desc: '工具栏'
        },
        component: () => import('@/pages/tchart/docs/option/toolbox.md')
      },
      {
        name: 'Tooltip',
        title: 'Tooltip 数据提示框',
        path: _('docs/option/tooltip'),
        meta: {
          documentTitle: 'Tooltip - TVision',
          title: 'Tooltip',
          desc: 'Tooltip 是一种交互式功能，用户在悬停于图表元素时，能以弹出窗口的形式展示相关数据和信息。'
        },
        component: () => import('@/pages/tchart/docs/option/tooltip.md')
      },
      {
        name: 'Geo',
        title: 'Geo 地理坐标系组件',
        path: _('docs/option/geo'),
        meta: {
          documentTitle: 'Geo - TVision',
          title: 'Geo',
          desc: '地理坐标系组件'
        },
        component: () => import('@/pages/tchart/docs/option/geo.md')
      },
      {
        name: 'MarkArea',
        title: 'MarkArea 数据标域',
        path: _('docs/option/markArea'),
        meta: {
          documentTitle: 'MarkArea - TVision',
          title: 'MarkArea',
          desc: '数据标域组件'
        },
        component: () => import('@/pages/tchart/docs/option/markArea.md')
      },
      {
        name: 'MarkLine',
        title: 'MarkLine 标识线',
        path: _('docs/option/markLine'),
        meta: {
          documentTitle: 'MarkLine - TVision',
          title: 'MarkLine',
          desc: '标识线组件'
        },
        component: () => import('@/pages/tchart/docs/option/markLine.md')
      },
      {
        name: 'VisualMap',
        title: 'VisualMap 视觉映射组件',
        path: _('docs/option/visualMap'),
        meta: {
          documentTitle: 'VisualMap - TVision',
          title: 'VisualMap',
          desc: '一种帮助图表展示数据范围的可视化组件'
        },
        component: () => import('@/pages/tchart/docs/option/visualMap.md')
      },
      {
        name: 'Node',
        title: 'Node 节点配置',
        path: _('docs/option/node'),
        meta: {
          documentTitle: 'Node - TVision',
          title: 'Node',
          desc: '拓扑图节点配置'
        },
        component: () => import('@/pages/tchart/docs/option/node.md')
      },
      {
        name: 'Link',
        title: 'Link 链路配置',
        path: _('docs/option/link'),
        meta: {
          documentTitle: 'Link - TVision',
          title: 'Link',
          desc: '拓扑图链路配置'
        },
        component: () => import('@/pages/tchart/docs/option/link.md')
      },
      {
        name: 'Hooks',
        title: 'Hooks 拓扑hooks',
        path: _('docs/option/hooks'),
        meta: {
          documentTitle: 'Hooks - TVision',
          title: 'Hooks',
          desc: '拓扑hooks'
        },
        component: () => import('@/pages/tchart/docs/option/hooks.md')
      },
      {
        name: 'Series',
        title: 'Series 数据系列',
        children: [
          {
            name: 'Series_Line',
            title: 'Line 折线图',
            path: _('docs/option/series-line'),
            meta: {
              documentTitle: 'Series_Line - TVision',
              title: 'Series_Line',
              desc: '折线图数据序列配置'
            },
            component: () => import('@/pages/tchart/docs/option/series/line.md')
          },
          {
            name: 'Series_Bar',
            title: 'Bar 条形图',
            path: _('docs/option/series-bar'),
            meta: {
              documentTitle: 'Series_Bar - TVision',
              title: 'Series_Bar',
              desc: '条形图数据序列配置'
            },
            component: () => import('@/pages/tchart/docs/option/series/bar.md')
          },
          {
            name: 'Series_Pie',
            title: 'Pie 饼图',
            path: _('docs/option/series-pie'),
            meta: {
              documentTitle: 'Series_Pie - TVision',
              title: 'Series_Pie',
              desc: '饼图数据序列配置'
            },
            component: () => import('@/pages/tchart/docs/option/series/pie.md')
          },
          {
            name: 'Series_Funnel',
            title: 'Funnel 漏斗图',
            path: _('docs/option/series-funnel'),
            meta: {
              documentTitle: 'Series_Funnel - TVision',
              title: 'Series_Funnel',
              desc: '漏斗图数据序列配置'
            },
            component: () => import('@/pages/tchart/docs/option/series/funnel.md')
          },
          {
            name: 'Series_Flame',
            title: 'Flame 火焰图',
            path: _('docs/option/series-flame'),
            meta: {
              documentTitle: 'Series_Flame - TVision',
              title: 'Series_Flame',
              desc: '火焰图数据序列配置'
            },
            component: () => import('@/pages/tchart/docs/option/series/flame.md')
          },
          {
            name: 'Series_Gauge',
            title: 'Gauge 仪表盘',
            path: _('docs/option/series-gauge'),
            meta: {
              documentTitle: 'Series_Gauge - TVision',
              title: 'Series_Gauge',
              desc: '仪表盘数据序列配置'
            },
            component: () => import('@/pages/tchart/docs/option/series/gauge.md')
          },
          {
            name: 'Series_HBar',
            title: 'HBar 磁盘分区图',
            path: _('docs/option/series-hbar'),
            meta: {
              documentTitle: 'Series_HBar - TVision',
              title: 'Series_HBar',
              desc: '磁盘分区图数据序列配置'
            },
            component: () => import('@/pages/tchart/docs/option/series/hbar.md')
          },
          {
            name: 'Series_Heatmap',
            title: 'Heatmap 热力图',
            path: _('docs/option/series-heatmap'),
            meta: {
              documentTitle: 'Series_Heatmap - TVision',
              title: 'Series_Heatmap',
              desc: '热力图数据序列配置'
            },
            component: () => import('@/pages/tchart/docs/option/series/heatmap.md')
          },
          {
            name: 'Series_LiquidFill',
            title: 'LiquidFill 水波图',
            path: _('docs/option/series-liquidFill'),
            meta: {
              documentTitle: 'Series_LiquidFill - TVision',
              title: 'Series_LiquidFill',
              desc: '水波图数据序列配置'
            },
            component: () => import('@/pages/tchart/docs/option/series/liquid-fill.md')
          },
          {
            name: 'Series_Map',
            title: 'Map 地图',
            path: _('docs/option/series-map'),
            meta: {
              documentTitle: 'Series_Map - TVision',
              title: 'Series_Map',
              desc: '地图数据序列配置'
            },
            component: () => import('@/pages/tchart/docs/option/series/map.md')
          },
          {
            name: 'Series_Radar',
            title: 'Radar 雷达图',
            path: _('docs/option/series-radar'),
            meta: {
              documentTitle: 'Series_Radar - TVision',
              title: 'Series_Radar',
              desc: '雷达图数据序列配置'
            },
            component: () => import('@/pages/tchart/docs/option/series/radar.md')
          },
          {
            name: 'Series_Sankey',
            title: 'Sankey 桑基图',
            path: _('docs/option/series-sankey'),
            meta: {
              documentTitle: 'Series_Sankey - TVision',
              title: 'Series_Sankey',
              desc: '桑基图数据序列配置'
            },
            component: () => import('@/pages/tchart/docs/option/series/sankey.md')
          },
          {
            name: 'Series_Treemap',
            title: 'Treemap 矩形树图',
            path: _('docs/option/series-treemap'),
            meta: {
              documentTitle: 'Series_Treemap - TVision',
              title: 'Series_Treemap',
              desc: '矩形树图数据序列配置'
            },
            component: () => import('@/pages/tchart/docs/option/series/treemap.md')
          },
          {
            name: 'Series_Wordcloud',
            title: 'Wordcloud 词云',
            path: _('docs/option/series-wordcloud'),
            meta: {
              documentTitle: 'Series_Wordcloud - TVision',
              title: 'Series_Wordcloud',
              desc: '词云数据序列配置'
            },
            component: () => import('@/pages/tchart/docs/option/series/wordcloud.md')
          }
        ]
      }
    ],
    api: [
      {
        name: 'API',
        title: 'API',
        path: _('docs/api'),
        meta: {
          documentTitle: 'API - TVision',
          title: 'API',
          desc: '图表实例 API'
        },
        component: () => import('@/pages/tchart/docs/api/api.md')
      }
    ]
  }
}

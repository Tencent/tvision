import { QUICK_START_PATH, redirectQuickStart } from './quick-start'

export default (prefix) => {
  const _ = path => prefix ? `${prefix}/${path}` : path

  const routes = {
    title: '桌面图表库',
    docs: [
      {
        title: '开始',
        children: [
          {
            name: 'Intro',
            title: '简介',
            path: _('intro'),
            meta: {
              documentTitle: '简介 - TVision',
              spline: 'intro.png'
            },
            component: () => import('@tvision/tchart/intro.md')
          },
          {
            name: 'Quick Start',
            title: '快速开始',
            path: QUICK_START_PATH,
            redirect: redirectQuickStart
          },
          {
            name: 'Changelog',
            title: '更新日志',
            path: '/tchart/changelog',
            meta: {
              documentTitle: '更新日志 - TVision',
              title: '更新日志',
              desc: 'Changelog',
              spline: 'intro.png'
            },
            component: () => import('../../../../packages/tvision-charts/CHANGELOG.md')
          },
          {
            name: 'Overview',
            title: '图表概览',
            path: _('chart/overview'),
            meta: {
              documentTitle: '图表概览 - TVision',
              title: '图表概览',
              desc: 'Overview',
              spline: 'overview.png'
            },
            component: () => import('@/pages/tchart/intro/overview.vue')
          }
        ]
      },
      {
        title: '全局配置',
        children: [
          {
            name: 'Theme',
            title: '主题配置',
            path: _('global/theme'),
            meta: {
              documentTitle: '主题配置 - TVision',
              title: '主题配置',
              desc: '通过主题名切换图表配色'
            },
            component: () => import('@/pages/tchart/docs/global/theme.md')
          },
          {
            name: 'DarkMode',
            title: '深色模式',
            path: _('global/dark-mode'),
            meta: {
              documentTitle: '深色模式 - TVision',
              title: '深色模式',
              desc: '配置图表与页面的深色模式'
            },
            component: () => import('@/pages/tchart/docs/global/dark-mode.md')
          }
        ]
      },
      {
        title: '图表',
        children: [
          {
            name: 'Line',
            title: '折线图',
            path: _('line'),
            meta: {
              documentTitle: '折线图 - TVision',
              spline: 'chart-demo.png'
            },
            component: () => import('@tchart-demo/line/line.md')
          },
          {
            name: 'Area',
            title: '面积图',
            path: _('area'),
            meta: {
              documentTitle: '面积图 - TVision',
              spline: 'chart-demo.png'
            },
            component: () => import('@tchart-demo/area/area.md')
          },
          {
            name: 'Column',
            title: '柱状图',
            path: _('column'),
            meta: {
              documentTitle: '柱状图 - TVision',
              spline: 'chart-demo.png'
            },
            component: () => import('@tchart-demo/column/column.md')
          },
          {
            name: 'Bar',
            title: '条形图',
            path: _('bar'),
            meta: {
              documentTitle: '条形图 - TVision',
              spline: 'chart-demo.png'
            },
            component: () => import('@tchart-demo/bar/bar.md')
          },
          {
            name: 'Line Column',
            title: '折线柱状图',
            path: _('line-column'),
            meta: {
              documentTitle: '折线柱状图 - TVision',
              spline: 'chart-demo.png'
            },
            component: () => import('@tchart-demo/line-column/line-column.md')
          },
          {
            name: 'Pie',
            title: '饼图',
            path: _('pie'),
            meta: {
              documentTitle: '饼图 - TVision',
              spline: 'chart-demo.png'
            },
            component: () => import('@tchart-demo/pie/pie.md')
          },
          {
            name: 'Ring',
            title: '环图',
            path: _('ring'),
            meta: {
              documentTitle: '环图 - TVision',
              spline: 'chart-demo.png'
            },
            component: () => import('@tchart-demo/ring/ring.md')
          },
          {
            name: 'Rose',
            title: '玫瑰图',
            path: _('rose'),
            meta: {
              documentTitle: '玫瑰图 - TVision',
              spline: 'chart-demo.png'
            },
            component: () => import('@tchart-demo/rose/rose.md')
          },
          {
            name: 'radar',
            title: '雷达图',
            path: _('radar'),
            meta: {
              documentTitle: '雷达图 - TVision',
              spline: 'chart-demo.png'
            },
            component: () => import('@tchart-demo/radar/radar.md')
          },
          {
            name: 'liquid-fill',
            title: '水波图',
            path: _('liquid-fill'),
            meta: {
              documentTitle: '水波图 - TVision',
              spline: 'chart-demo.png'
            },
            component: () => import('@tchart-demo/liquid-fill/liquid-fill.md')
          },
          {
            name: 'gauge',
            title: '仪表盘',
            path: _('gauge'),
            meta: {
              documentTitle: '仪表盘 - TVision',
              spline: 'chart-demo.png'
            },
            component: () => import('@tchart-demo/gauge/gauge.md')
          },
          {
            name: 'funnel',
            title: '漏斗图',
            path: _('funnel'),
            meta: {
              documentTitle: '漏斗图 - TVision',
              spline: 'chart-demo.png'
            },
            component: () => import('@tchart-demo/funnel/funnel.md')
          },
          {
            name: 'waterfall',
            title: '瀑布图',
            path: _('waterfall'),
            meta: {
              documentTitle: '瀑布图 - TVision',
              spline: 'chart-demo.png'
            },
            component: () => import('@tchart-demo/waterfall/waterfall.md')
          },
          {
            name: 'wordcloud',
            title: '词云',
            path: _('wordcloud'),
            meta: {
              documentTitle: '词云 - TVision',
              spline: 'chart-demo.png'
            },
            component: () => import('@tchart-demo/wordcloud/wordcloud.md')
          },
          {
            name: 'sankey',
            title: '桑基图',
            path: _('sankey'),
            meta: {
              documentTitle: '桑基图 - TVision',
              spline: 'chart-demo.png'
            },
            component: () => import('@tchart-demo/sankey/sankey.md')
          },
          {
            name: 'hbar',
            title: '磁盘分区图',
            path: _('hbar'),
            meta: {
              documentTitle: '磁盘分区图 - TVision',
              spline: 'chart-demo.png'
            },
            component: () => import('@tchart-demo/hbar/hbar.md')
          },
          {
            name: 'heatmap',
            title: '热力图',
            path: _('heatmap'),
            meta: {
              documentTitle: '热力图 - TVision',
              spline: 'chart-demo.png'
            },
            component: () => import('@tchart-demo/heatmap/heatmap.md')
          },
          {
            name: 'flame',
            title: '火焰图',
            path: _('flame'),
            meta: {
              documentTitle: '火焰图 - TVision',
              spline: 'chart-demo.png'
            },
            component: () => import('@tchart-demo/flame/flame.md')
          },
          {
            name: 'topo',
            title: '拓扑图',
            path: _('topo'),
            meta: {
              documentTitle: '拓扑图 - TVision',
              spline: 'chart-demo.png'
            },
            component: () => import('@tchart-demo/topo/topo.md')
          },
          {
            name: 'treemap',
            title: '矩形树图',
            path: _('treemap'),
            meta: {
              documentTitle: '矩形树图 - TVision',
              spline: 'chart-demo.png'
            },
            component: () => import('@tchart-demo/treemap/treemap.md')
          }
        ].map(item => ({
          ...item,
          meta: { ...item.meta, chartExample: true }
        }))
      }
    ]
  }

  return routes
}

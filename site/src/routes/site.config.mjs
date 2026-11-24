const siteConfig = {
  design: {
    title: '开始',
    url: 'design',
    docs: [
      {
        name: 'TVision',
        title: 'TVision',
        children: [
          {
            name: 'principle',
            title: '设计原则',
            meta: {
              documentTitle: '设计原则 - TVision',
              title: '设计原则',
              desc: '让数据表达准确、信息易于理解，并在不同场景中保持一致。'
            },
            path: '/design/principle',
            component: () => import('@/pages/design/principle.vue')
          }
        ]
      },
      {
        name: 'global',
        title: '全局样式',
        children: [
          {
            name: 'color',
            title: '色彩',
            meta: {
              documentTitle: '色彩 - TVision',
              title: '色彩',
              desc: 'Colors',
              spline: 'global-style.png'
            },
            path: '/design/color',
            component: () => import('@/pages/design/color.vue')
          },
          {
            name: 'fonts',
            title: '文字',
            path: '/design/fonts',
            meta: {
              documentTitle: '文字 - TVision',
              title: '文字',
              desc: 'Text',
              spline: 'global-style.png'
            },
            component: () => import('@/pages/design/text.vue')
          }
        ]
      },
      {
        name: 'chart',
        title: '图表构成',
        children: [
          {
            name: 'composition',
            title: '组件概览',
            path: '/design/composition',
            meta: {
              documentTitle: '组件概览 - TVision',
              title: '组件概览',
              desc: 'Chart Composition'
            },
            component: () => import('@tvision/design/composition.md')
          },
          {
            name: 'title',
            title: '标题',
            path: '/design/title',
            meta: {
              documentTitle: '标题 - TVision',
              title: '标题',
              desc: 'Title'
            },
            component: () => import('@tvision/design/title.md')
          },
          {
            name: 'axis',
            title: '直角坐标系',
            path: '/design/axis',
            meta: {
              documentTitle: '直角坐标系 - TVision',
              title: '直角坐标系',
              desc: 'Axis'
            },
            component: () => import('@tvision/design/axis.md')
          },
          {
            name: 'legend',
            title: '图例',
            path: '/design/legend',
            meta: {
              documentTitle: '图例 - TVision',
              title: '图例',
              desc: 'Legend'
            },
            component: () => import('@tvision/design/legend.md')
          },
          {
            name: 'label',
            title: '数据标签',
            path: '/design/label',
            meta: {
              documentTitle: '数据标签 - TVision',
              title: '数据标签',
              desc: 'Label'
            },
            component: () => import('@tvision/design/label.md')
          },
          {
            name: 'tooltip',
            title: '数据提示',
            path: '/design/tooltip',
            meta: {
              documentTitle: '数据提示 - TVision',
              title: '数据提示',
              desc: 'Tooltip'
            },
            component: () => import('@tvision/design/tooltip.md')
          },
          {
            name: 'thumbnail_axis',
            title: '缩略轴',
            path: '/design/thumbnail_axis',
            meta: {
              documentTitle: '缩略轴 - TVision',
              title: '缩略轴',
              desc: 'Thumbnail Axis'
            },
            component: () => import('@tvision/design/thumbnail_axis.md')
          },
          {
            name: 'auxiliary_line',
            title: '辅助线',
            path: '/design/auxiliary_line',
            meta: {
              documentTitle: '辅助线 - TVision',
              title: '辅助线',
              desc: 'Auxiliary Line'
            },
            component: () => import('@tvision/design/auxiliary_line.md')
          }
        ]
      }
    ]
  },
  about: {
    title: '关于',
    url: 'about',
    docs: [
        {
          title: '介绍',
          children: [
            {
              name: 'introduce',
              title: '关于我们',
              path: '/about/introduce',
              meta: {
                documentTitle: '关于我们 - TVision'
              },
              component: () => import('@tvision/about/introduce.md')
            },
            {
              name: 'roadmap',
              title: '后续计划',
              path: '/about/roadmap',
              meta: {
                documentTitle: '后续计划 - TVision',
                title: '后续计划',
                desc: ''
              },
              component: () => import('@tvision/about/roadmap.md')
            },
            {
              name: 'contributing',
              title: '如何贡献',
              path: '/about/contributing',
              meta: {
                documentTitle: '如何贡献 - TVision'
              },
              component: () => import('../../../CONTRIBUTING.md')
            },
            {
              name: 'contact',
              title: '联系我们',
              path: '/about/contact',
              meta: {
                documentTitle: '联系我们 - TVision'
              },
              component: () => import('@tvision/about/contact.md')
            }
          ]
        }
      ]
  }
}

export default siteConfig

import getDocsRoutes from './docs'
import getExampleRoutes from './example'
import chartDemoRoute from './demos'
import { quickStartRoutes } from './quick-start'

function processRoutes (docs) {
  let docsRoutes = []
  let docRoute

  docs.forEach((item) => {
    if (item.children) {
      docsRoutes = docsRoutes.concat(processRoutes(item.children))
    } else {
      docRoute = {
        name: item.name,
        path: item.path,
        meta: item.meta || {}
      }
      if (item.redirect) {
        docRoute.redirect = item.redirect
      }
      if (item.component) {
        docRoute.component = item.component
      }
      if (item.beforeEnter) {
        docRoute.beforeEnter = item.beforeEnter
      }
      docsRoutes.push(docRoute)
    }
  })
  return docsRoutes
}

function findFirstPath (docs) {
  if (!docs || !docs.length) return ''
  for (let i = 0; i < docs.length; i++) {
    if (docs[i].path) return docs[i].path
    const pathInChild = findFirstPath(docs[i].children)
    if (pathInChild) return pathInChild
  }
  return ''
}

export const TCHART_ROUTE_PREFIX = '/tchart'

const docsRoutes = getDocsRoutes(TCHART_ROUTE_PREFIX)
const exampleRoutes = getExampleRoutes(TCHART_ROUTE_PREFIX)

const chartRoutes = processRoutes(exampleRoutes.docs)

const oldChartRoutes = chartRoutes.filter(route => route.meta.chartExample).map(route => ({
  path: `${TCHART_ROUTE_PREFIX}/chart/${route.path.split('/').pop()}`,
  redirect: ({ query, hash }) => ({ path: route.path, query, hash })
}))

export default {
  name: 'Tcharts',
  path: TCHART_ROUTE_PREFIX,
  redirect: '/tchart/chart',
  component: () => import('@/pages/tchart/index.vue'),
  children: [
    {
      path: 'demos/legacy',
      component: () => import('@/pages/tchart/demos/legacy.vue'),
      meta: { documentTitle: '历史示例 - TVision' }
    },
    chartDemoRoute,
    {
      name: 'chart-editor',
      path: 'editor/:category/:slug',
      component: () => import('@/pages/tchart/editor/index.vue'),
      props: true,
      meta: { documentTitle: '图表配置 - TVision' }
    },
    {
      path: '/tchart/docs',
      redirect: findFirstPath(docsRoutes.option),
      meta: {
        documentTitle: '使用文档 - TVision'
      },
      component: () => import('@/pages/tchart/docs/index.vue'),
      children: processRoutes(docsRoutes.option).concat(processRoutes(docsRoutes.api))
    },
    {
      path: '/tchart/chart',
      redirect: '/tchart/chart/overview',
      meta: {
        documentTitle: '示例 - TVision'
      },
      component: () => import('@/pages/tchart/examples/index.vue'),
      children: [...chartRoutes, ...quickStartRoutes, ...oldChartRoutes]
    }
  ]
}

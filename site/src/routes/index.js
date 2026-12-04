import siteConfig from './site.config.mjs'
import tchartRoutes from './tchart'
import { getSiteNavigation } from '@/tvision-site-components/config/navigation'

function getDocsRoutes (docs) {
  let docsRoutes = []
  let docRoute

  docs.forEach((item) => {
    if (item.children) {
      docsRoutes = docsRoutes.concat(getDocsRoutes(item.children))
    } else {
      docRoute = {
        name: item.name,
        path: item.path,
        meta: item.meta || {},
        redirect: item.redirect,
        component: item.component
      }
      docsRoutes.push(docRoute)
    }
  })
  return docsRoutes
}

// 内部站点保留品牌首页；外部站点根路径直接进入图表库
const { home } = getSiteNavigation(location.hostname, import.meta.env.VITE_INTERNAL_HOSTS)
const homeRoute = home.redirect
  ? home
  : {
    ...home,
    meta: {
      documentTitle: 'TVision - 开源的企业级设计体系'
    },
    component: () => import('@/pages/home/index.vue')
  }

const routes = [
  homeRoute,
  {
    path: '/design',
    redirect: '/design/principle',
    component: () => import('@/pages/design/index.vue'),
    children: getDocsRoutes(siteConfig.design.docs)
  },
  {
    path: '/source',
    name: 'source',
    meta: {
      documentTitle: '设计资源 - TVision'
    },
    component: () => import('@/pages/design/source.vue')
  },
  {
    path: '/about',
    redirect: '/about/introduce',
    meta: {
      documentTitle: '关于我们 - TVision'
    },
    component: () => import('@/pages/about/index.vue'),
    children: getDocsRoutes(siteConfig.about.docs)
  },
  tchartRoutes,
  {
    path: '/:pathMatch(.*)*',
    redirect: '/'
  }
]
export default routes

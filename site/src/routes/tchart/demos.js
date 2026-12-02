import { defineAsyncComponent } from 'vue'

const demos = import.meta.glob('@/demos/*/*/preview.vue')

export default function getDemoRoutes () {
  return Object.entries(demos).map(([file, load]) => {
    const [, category, slug] = file.match(/\/([^/]+)\/([^/]+)\/preview\.vue$/)
    const path = `demos/${category}/${slug}`
    return {
      path,
      name: path,
      component: () => import('@/pages/tchart/demos/index.vue'),
      props: { demo: defineAsyncComponent(load) },
      meta: { chartFramework: true, documentTitle: `${slug} - TVision` }
    }
  })
}

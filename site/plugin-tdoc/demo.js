export default function renderDemo (md, container) {
  md.use(container, 'demo', {
    validate (params) {
      return /^demo\s+[a-z0-9-]+\s+[a-z0-9-]+$/.test(params.trim())
    },
    render (tokens, index) {
      if (tokens[index].nesting !== 1) return '</chart-doc-demo>'

      const [, slug, category] = tokens[index].info.trim().split(/\s+/)
      const name = `Demo${slug.replace(/-/g, '')}`
      return `
        <chart-doc-demo
          class="tdesign-demo-wrapper tdesign-demo-item--${category}-${slug} tdesign-demo-item--${category}"
          category="${category}"
          slug="${slug}"
          :sources="demoSources.${name}"
        >
          <template #default="{ theme }">
            <${name} :theme="theme" />
          </template>
      `
    }
  })
}

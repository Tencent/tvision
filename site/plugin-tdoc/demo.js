export default function renderDemo (md, container) {
  md.use(container, 'demo', {
    validate (params) {
      return /^demo\s+[a-z0-9-]+\s+[a-z0-9-]+$/.test(params.trim())
    },
    render (tokens, index) {
      if (tokens[index].nesting !== 1) return '</chart-doc-demo>'

      const [, slug, category] = tokens[index].info.trim().split(/\s+/)
      let headingIndex = index - 1
      while (headingIndex >= 0 && tokens[headingIndex].type !== 'heading_open') headingIndex--
      const heading = tokens[headingIndex]
      const anchor = md.utils.escapeHtml(heading?.attrGet('id') || '')
      return `
        <chart-doc-demo
          class="tdesign-demo-wrapper tdesign-demo-item--${category}-${slug} tdesign-demo-item--${category}"
          :demo="getDemo('${category}', '${slug}')"
          anchor="${anchor}"
        >
      `
    }
  })
}

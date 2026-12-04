import fs from 'node:fs'
import path from 'node:path'
import mdToVue from './md-to-vue.js'

export default {
  before ({ source, file }) {
    const category = path.basename(path.dirname(file))
    const demoRoot = path.resolve(__dirname, '../src/demos', category)
    if (!fs.existsSync(demoRoot) || path.basename(file) !== `${category}.md`) return source

    return source.replace(/^\{\{\s+([a-z0-9-]+)\s+\}\}\s*$/gm, (_, demo) => {
      if (!fs.existsSync(path.join(demoRoot, demo, 'preview.vue'))) {
        throw new Error(`Unknown demo "${demo}" in ${file}`)
      }
      return `\n::: demo ${demo} ${category}\n:::\n`
    })
  },

  render ({ source, file, md }) {
    const demos = new Map()
    for (const [, slug, category] of source.matchAll(/^:::[ \t]+demo[ \t]+([a-z0-9-]+)[ \t]+([a-z0-9-]+)[ \t]*$/gm)) {
      const name = `Demo${slug.replace(/-/g, '')}`
      const base = `@/demos/${category}/${slug}`
      if (demos.has(name) && demos.get(name) !== base) {
        throw new Error(`Conflicting demo names in ${file}: ${name}`)
      }
      demos.set(name, base)
    }

    const entries = [...demos]
    return mdToVue({
      md,
      file,
      source,
      demoDefsStr: entries.map(([name, base]) => `const ${name} = defineAsyncComponent(() => import('${base}/vue.vue'));`).join('\n'),
      demoInstallStr: entries.map(([name]) => name).join(','),
      demoCodeEntries: entries.map(([name, base]) => `
        ${name}: {
          options: () => import('${base}/options.ts?raw'),
          createOptions: () => import('${base}/options.ts').then(module => module.createOptions()),
          native: () => import('${base}/native.js?raw'),
          react: () => import('${base}/react.jsx?raw'),
          vue: () => import('${base}/vue.vue?raw')
        }`).join(',')
    })
  }
}

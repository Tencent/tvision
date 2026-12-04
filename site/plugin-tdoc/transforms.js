import fs from 'node:fs'
import path from 'node:path'
import mdToVue from './md-to-vue.js'

export default {
  before ({ source, file }) {
    const category = path.basename(path.dirname(file))
    const demoRoot = path.resolve(__dirname, '../src/demos', category)
    if (!fs.existsSync(demoRoot) || path.basename(file) !== `${category}.md`) return source

    return source.replace(/^\{\{\s+([a-z0-9-]+)\s+\}\}\s*$/gm, (_, demo) => {
      for (const entry of ['options.ts', 'native.js', 'vue.vue', 'react.jsx']) {
        if (!fs.existsSync(path.join(demoRoot, demo, entry))) {
          throw new Error(`Missing "${demo}/${entry}" in ${file}`)
        }
      }
      return `\n::: demo ${demo} ${category}\n:::\n`
    })
  },

  render ({ source, file, md }) {
    const demos = new Map()
    for (const [, slug, category] of source.matchAll(/^:::[ \t]+demo[ \t]+([a-z0-9-]+)[ \t]+([a-z0-9-]+)[ \t]*$/gm)) {
      const name = `Demo${slug.replace(/-/g, '')}`
      const base = `${category}/${slug}`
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
      demoDefsStr: entries.map(([name, base]) => {
        const [category, slug] = base.split('/')
        return `const ${name}Entry = getDemo('${category}', '${slug}'); const ${name} = defineAsyncComponent(${name}Entry.entries.vue);`
      }).join('\n'),
      demoInstallStr: entries.map(([name]) => name).join(','),
      demoCodeEntries: entries.map(([name]) => `${name}: ${name}Entry`).join(',')
    })
  }
}

import path from 'node:path'
import mdToVue from './md-to-vue.js'
import { expandDemoReferences, readDemoReferences } from './demo-references.js'

export default {
  before ({ source, file }) {
    return expandDemoReferences(source, file, path.resolve(__dirname, '../src/demos'))
  },

  render ({ source, file, md }) {
    const demos = new Map()
    for (const { slug, category } of readDemoReferences(source)) {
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

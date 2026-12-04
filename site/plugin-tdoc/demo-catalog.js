import { globSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { demoFiles, expandDemoReferences, readDemoReferences } from './demo-references.js'

const catalogModule = 'virtual:chart-demo-catalog'
const demoUrl = '/src/demos/'
const examplesDir = 'src/pages/tchart/examples'

export default function demoCatalog (siteDir, includeUnlisted) {
  return {
    name: 'tvision-chart-demo-catalog',

    resolveId (id) {
      if (id === catalogModule) return '\0' + id
    },

    load (id) {
      if (id !== '\0' + catalogModule) return

      const docs = {}
      const demosDir = path.join(siteDir, 'src/demos')
      for (const file of globSync(examplesDir + '/*/*.md', { cwd: siteDir }).sort()) {
        const category = path.basename(path.dirname(file))
        if (path.basename(file) !== category + '.md') continue

        const absoluteFile = path.join(siteDir, file)
        this.addWatchFile(absoluteFile)
        const markdown = expandDemoReferences(readFileSync(absoluteFile, 'utf8'), absoluteFile, demosDir)
        docs[category] = readDemoReferences(markdown)
      }

      const roots = includeUnlisted
        ? [demoUrl + '*/*']
        : [...new Set(Object.values(docs).flatMap(entries => entries.map(({ category, slug }) => demoUrl + category + '/' + slug)))]
      const patterns = files => JSON.stringify(roots.map(root => root + '/' + files))
      const frameworkFiles = Object.values(demoFiles).join(',')
      return `
        export const configs = import.meta.glob(${patterns('options.ts')})
        export const runtimeEntries = import.meta.glob(${patterns('{' + frameworkFiles + '}')})
        export const sourceEntries = import.meta.glob(${patterns('{' + frameworkFiles + ',options.ts}')}, {
          import: 'default', query: '?raw'
        })
        export const overviewEntries = ${JSON.stringify(docs)}
        export const filenames = ${JSON.stringify(demoFiles)}
      `
    }
  }
}

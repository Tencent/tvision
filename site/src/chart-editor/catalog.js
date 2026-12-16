import { configs, runtimeEntries, sourceEntries, filenames } from 'virtual:chart-demo-catalog'
import { createDemoEntryPreview } from './components/demo-entry-preview'
import { inlineDemoOptions } from './source'
import { replayDemoModule } from './replay'

const chartTypes = {
  area: 'line',
  column: 'bar',
  hbar: 'HBar',
  heatmap: 'heatMap',
  'line-column': 'line',
  'liquid-fill': 'liquidFill',
  ring: 'pie',
  rose: 'pie',
  waterfall: 'bar'
}

export function toDemoSlug (value) {
  return value.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase()
}

export function chartTypeForCategory (category) {
  const name = toDemoSlug(category)
  return Object.hasOwn(chartTypes, name) ? chartTypes[name] : name
}

export const demoCategories = new Map()

for (const [file, loadConfig] of Object.entries(configs)) {
  const [, , , category, slug] = file.split('/')
  const root = file.slice(0, -'/options.ts'.length)
  const entries = Object.fromEntries(Object.entries(filenames).map(([framework, filename]) => [
    framework,
    runtimeEntries[root + '/' + filename]
  ]))
  const sources = new Map()
  let preview
  const demo = {
    category,
    slug,
    chartType: chartTypeForCategory(category),
    entries,
    preview () {
      if (!preview) preview = createDemoEntryPreview(entries)
      return preview
    },
    async loadCases () {
      const { createOptions, createCases } = await loadConfig()
      return createCases ? createCases() : [{ title: '', options: createOptions() }]
    },
    async replay (options, signal) {
      return replayDemoModule(await loadConfig(), options, signal)
    },
    loadSource (framework) {
      if (!sources.has(framework)) {
        const entry = sourceEntries[root + '/' + filenames[framework]]
        const options = sourceEntries[root + '/options.ts']
        sources.set(framework, Promise.all([entry(), options()]).then(([source, config]) =>
          inlineDemoOptions(source, config)
        ).catch(error => {
          sources.delete(framework)
          throw error
        }))
      }
      return sources.get(framework)
    }
  }

  if (!demoCategories.has(category)) demoCategories.set(category, new Map())
  demoCategories.get(category).set(slug, demo)
}

export function getDemo (category, slug) {
  return demoCategories.get(toDemoSlug(category))?.get(toDemoSlug(slug))
}

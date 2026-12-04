import fs from 'node:fs'
import path from 'node:path'

export const demoFiles = { native: 'native.js', vue: 'vue.vue', react: 'react.jsx' }

export function expandDemoReferences (source, file, demosDir) {
  const category = path.basename(path.dirname(file))
  const demoRoot = path.join(demosDir, category)
  if (!fs.existsSync(demoRoot) || path.basename(file) !== category + '.md') return source

  return source.replace(/^\{\{\s+([a-z0-9-]+)\s+\}\}\s*$/gm, (_, slug) => {
    for (const entry of ['options.ts', ...Object.values(demoFiles)]) {
      if (!fs.existsSync(path.join(demoRoot, slug, entry))) {
        throw new Error(`Missing "${slug}/${entry}" in ${file}`)
      }
    }
    return `\n::: demo ${slug} ${category}\n:::\n`
  })
}

export function readDemoReferences (source) {
  const demos = []
  let title
  const headingsAndDemos = /^(?:#{1,6}[ \t]+(.+)|:::[ \t]+demo[ \t]+([a-z0-9-]+)[ \t]+([a-z0-9-]+)[ \t]*)$/gm
  for (const [, heading, slug, category] of source.matchAll(headingsAndDemos)) {
    if (heading) title = heading.trim()
    else demos.push({ slug, category, title: title || slug })
  }
  return demos
}

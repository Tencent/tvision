import chartsPackage from '../../../packages/tvision-charts/package.json'
import chartsVuePackage from '../../../packages/tvision-charts-vue-next/package.json'
import chartsReactPackage from '../../../packages/tvision-charts-react/package.json'
import sitePackage from '../../package.json'
import { normalizeFramework } from './chart-framework'

const stackblitzDevVersions = {
  vite: '^6.2.0',
  '@vitejs/plugin-vue': '^5.2.1',
  '@vitejs/plugin-react': '^5.1.1'
}

const chartPackageVersions = {
  'tvision-charts': chartsPackage.version,
  'tvision-charts-vue-next': chartsVuePackage.version,
  'tvision-charts-react': chartsReactPackage.version
}

const stackblitzRc = `{
  "installDependencies": false,
  "startCommand": "pnpm install && pnpm dev"
}
`

const nativeViteConfig = `import { defineConfig } from 'vite'

export default defineConfig({})
`

const vueViteConfig = `import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  plugins: [vue()]
})
`

const reactViteConfig = `import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()]
})
`

const frameworkConfigs = {
  native: {
    demoFile: 'src/demo.js',
    mainFile: 'src/main.js',
    mainSource: `import mountDemo from './demo.js'

mountDemo(document.getElementById('app'))
`,
    viteConfig: nativeViteConfig,
    packageJson: version => ({
      name: 'tvision-charts-demo',
      version: '0.0.0',
      private: true,
      type: 'module',
      scripts: {
        dev: 'vite',
        build: 'vite build',
        serve: 'vite preview'
      },
      dependencies: {
        'tvision-charts': version('tvision-charts')
      },
      devDependencies: {
        vite: stackblitzDevVersions.vite
      }
    })
  },
  vue: {
    demoFile: 'src/demo.vue',
    mainFile: 'src/main.js',
    mainSource: `import { createApp } from 'vue'
import Demo from './demo.vue'

createApp(Demo).mount('#app')
`,
    viteConfig: vueViteConfig,
    packageJson: version => ({
      name: 'tvision-charts-vue-demo',
      version: '0.0.0',
      private: true,
      type: 'module',
      scripts: {
        dev: 'vite',
        build: 'vite build',
        serve: 'vite preview'
      },
      dependencies: {
        vue: sitePackage.dependencies.vue,
        'tvision-charts-vue-next': version('tvision-charts-vue-next')
      },
      devDependencies: {
        vite: stackblitzDevVersions.vite,
        '@vitejs/plugin-vue': stackblitzDevVersions['@vitejs/plugin-vue']
      }
    })
  },
  react: {
    demoFile: 'src/demo.jsx',
    mainFile: 'src/main.jsx',
    mainSource: `import React from 'react'
import { createRoot } from 'react-dom/client'
import Demo from './demo.jsx'

createRoot(document.getElementById('app')).render(
  <React.StrictMode>
    <Demo />
  </React.StrictMode>
)
`,
    viteConfig: reactViteConfig,
    packageJson: version => ({
      name: 'tvision-charts-react-demo',
      version: '0.0.0',
      private: true,
      type: 'module',
      scripts: {
        dev: 'vite',
        build: 'vite build',
        serve: 'vite preview'
      },
      dependencies: {
        react: sitePackage.dependencies.react,
        'react-dom': sitePackage.dependencies['react-dom'],
        'tvision-charts-react': version('tvision-charts-react')
      },
      devDependencies: {
        vite: stackblitzDevVersions.vite,
        '@vitejs/plugin-react': stackblitzDevVersions['@vitejs/plugin-react']
      }
    })
  }
}

function previewPrNumber (hostname) {
  return hostname.match(/^preview-pr-(\d+)-tvision\.surge\.sh$/)?.[1]
}

function packageVersion (name, hostname) {
  const prNumber = previewPrNumber(hostname)
  return prNumber ? `https://pkg.pr.new/Tencent/tvision/${name}@${prNumber}` : chartPackageVersions[name]
}

function indexHtml (mainFile) {
  return `<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>TVision 图表示例</title>
  </head>
  <body>
    <div id="app"></div>
    <script type="module" src="/${mainFile}"></script>
  </body>
</html>
`
}

export function findStackblitzAssetPaths (source) {
  return [...new Set(Array.from(source.matchAll(/fetch\(\s*['"`](\/[^'"`\s]+)['"`]/g), match => match[1]))]
}

export function createStackblitzProject ({ framework, source, title = 'TVision 图表示例', hostname = '', assets = {} }) {
  const name = normalizeFramework(framework)
  const config = frameworkConfigs[name]
  const files = {
    'index.html': indexHtml(config.mainFile),
    'package.json': JSON.stringify(config.packageJson(dependency => packageVersion(dependency, hostname)), null, 2) + '\n',
    'vite.config.js': config.viteConfig,
    '.stackblitzrc': stackblitzRc,
    [config.demoFile]: source,
    [config.mainFile]: config.mainSource
  }

  for (const [urlPath, content] of Object.entries(assets)) {
    if (!urlPath.startsWith('/') || urlPath.includes('..')) continue
    files['public' + urlPath] = content
  }

  return {
    title,
    template: 'node',
    entry: config.demoFile,
    files
  }
}

export async function loadStackblitzProject (demo, framework, { hostname = '', signal, fetchImpl = fetch } = {}) {
  const source = await demo.loadSource(framework)
  const assets = {}
  await Promise.all(findStackblitzAssetPaths(source).map(async assetPath => {
    try {
      const response = await fetchImpl(assetPath, { signal })
      if (response.ok) assets[assetPath] = await response.text()
    } catch (error) {
      if (signal?.aborted) throw error
    }
  }))

  const title = [demo.category, demo.slug].filter(Boolean).join(' / ')
  return createStackblitzProject({
    framework,
    source,
    title: title ? `TVision 图表示例 - ${title}` : undefined,
    hostname,
    assets
  })
}

export function stackblitzRunUrl (project) {
  return `https://stackblitz.com/run?file=${encodeURIComponent(project.entry)}`
}

export function submitStackblitzProject (project, targetWindow) {
  const targetDocument = targetWindow?.document
  if (!targetDocument?.body) throw new Error('无法打开 StackBlitz 窗口。')

  const form = targetDocument.createElement('form')
  form.method = 'POST'
  form.action = stackblitzRunUrl(project)
  form.style.display = 'none'

  const addField = (name, value) => {
    const input = targetDocument.createElement('input')
    input.type = 'hidden'
    input.name = name
    input.value = value
    form.appendChild(input)
  }

  addField('project[title]', project.title)
  addField('project[template]', project.template)
  for (const [file, content] of Object.entries(project.files)) {
    addField(`project[files][${file}]`, content)
  }

  targetDocument.body.appendChild(form)
  form.submit()
  form.remove()
}

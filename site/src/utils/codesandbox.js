import chartsPackage from '../../../packages/tvision-charts/package.json'
import chartsVuePackage from '../../../packages/tvision-charts-vue-next/package.json'
import chartsReactPackage from '../../../packages/tvision-charts-react/package.json'
import sitePackage from '../../package.json'
import { normalizeFramework } from './chart-framework'
import { findStackblitzAssetPaths } from './stackblitz'

const chartPackageVersions = {
  'tvision-charts': chartsPackage.version,
  'tvision-charts-vue-next': chartsVuePackage.version,
  'tvision-charts-react': chartsReactPackage.version
}

const vueStyleContent = `.tvision-demo__content {
  width: 100%;
  height: 350px;
}
`

function indexHtml () {
  return `<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>TVision 图表示例</title>
  </head>
  <body>
    <div id="app"></div>
    <script src="./src/main.js"></script>
  </body>
</html>
`
}

function withBabel7 (packageJson) {
  return {
    ...packageJson,
    devDependencies: {
      '@babel/core': '^7.24.0'
    }
  }
}

const nativeConfig = {
  template: 'parcel',
  demoFile: 'src/demo.js',
  assetPrefix: '',
  packageJson: () => withBabel7({
    name: 'tvision-charts-demo',
    version: '0.0.0',
    private: true,
    dependencies: {
      'tvision-charts': chartPackageVersions['tvision-charts']
    }
  }),
  files: async ({ source }) => ({
    'index.html': indexHtml(),
    'src/main.js': `import mountDemo from './demo.js'

mountDemo(document.getElementById('app'))
`,
    'src/demo.js': source
  })
}

const vueConfig = {
  template: 'parcel',
  demoFile: 'src/demo.js',
  assetPrefix: '',
  packageJson: () => withBabel7({
    name: 'tvision-charts-vue-demo',
    version: '0.0.0',
    private: true,
    dependencies: {
      vue: sitePackage.dependencies.vue,
      'tvision-charts-vue-next': chartPackageVersions['tvision-charts-vue-next']
    }
  }),
  files: async ({ source }) => ({
    'index.html': indexHtml(),
    'src/main.js': `import { createApp } from 'vue'
import Demo from './demo.js'
import './index.css'

createApp(Demo).mount('#app')
`,
    'src/index.css': vueStyleContent,
    'src/demo.js': await compileVueDemo(source)
  })
}

const reactConfig = {
  template: 'create-react-app',
  demoFile: 'src/demo.jsx',
  assetPrefix: 'public',
  packageJson: () => withBabel7({
    name: 'tvision-charts-react-demo',
    version: '0.0.0',
    private: true,
    dependencies: {
      react: sitePackage.dependencies.react,
      'react-dom': sitePackage.dependencies['react-dom'],
      'tvision-charts-react': chartPackageVersions['tvision-charts-react']
    }
  }),
  files: async ({ source }) => ({
    'src/index.js': `import React from 'react'
import { createRoot } from 'react-dom/client'
import Demo from './demo'

createRoot(document.getElementById('root')).render(<Demo />)
`,
    'src/demo.jsx': source
  })
}

const frameworkConfigs = {
  native: nativeConfig,
  vue: vueConfig,
  react: reactConfig
}

export const codesandboxDefineUrl = 'https://codesandbox.io/api/v1/sandboxes/define?json=1'

export const findCodesandboxAssetPaths = findStackblitzAssetPaths

export async function createCodesandboxProject ({ framework, source, title = 'TVision 图表示例', assets = {} }) {
  const name = normalizeFramework(framework)
  const config = frameworkConfigs[name]
  const files = {
    'sandbox.config.json': JSON.stringify({ template: config.template }, null, 2) + '\n',
    'package.json': JSON.stringify(config.packageJson(), null, 2) + '\n',
    ...await config.files({ source })
  }

  for (const [urlPath, content] of Object.entries(assets)) {
    if (!urlPath.startsWith('/') || urlPath.includes('..')) continue
    const assetPath = config.assetPrefix ? `${config.assetPrefix}${urlPath}` : urlPath.slice(1)
    files[assetPath] = content
  }

  return {
    title,
    template: config.template,
    entry: config.demoFile,
    files
  }
}

export function createCodesandboxPayload (project) {
  return {
    template: project.template,
    files: Object.fromEntries(
      Object.entries(project.files).map(([file, content]) => [file, { content }])
    )
  }
}

export async function loadCodesandboxProject (demo, framework, { signal, fetchImpl = fetch } = {}) {
  const source = await demo.loadSource(framework)
  const assets = {}
  await Promise.all(findCodesandboxAssetPaths(source).map(async assetPath => {
    try {
      const response = await fetchImpl(assetPath, { signal })
      if (response.ok) assets[assetPath] = await response.text()
    } catch (error) {
      if (signal?.aborted) throw error
    }
  }))

  const title = [demo.category, demo.slug].filter(Boolean).join(' / ')
  return createCodesandboxProject({
    framework,
    source,
    title: title ? `TVision 图表示例 - ${title}` : undefined,
    assets
  })
}

export function codesandboxUrl (sandboxId, entry) {
  return `https://codesandbox.io/s/${sandboxId}?file=/${entry}`
}

export async function submitCodesandboxProject (project, { signal, fetchImpl = fetch } = {}) {
  const response = await fetchImpl(codesandboxDefineUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json'
    },
    body: JSON.stringify(createCodesandboxPayload(project)),
    signal
  })
  if (!response.ok) throw new Error('CodeSandbox 创建失败。')

  const { sandbox_id: sandboxId } = await response.json()
  if (!sandboxId) throw new Error('CodeSandbox 返回数据无效。')

  return codesandboxUrl(sandboxId, project.entry)
}

async function compileVueDemo (source) {
  const { parse, compileScript } = await import('vue/compiler-sfc')
  const { descriptor, errors } = parse(source)
  if (errors.length) throw new Error(String(errors[0]))
  if (!descriptor.scriptSetup) return source

  const script = compileScript(descriptor, {
    id: 'codesandbox-demo',
    inlineTemplate: true,
    templateOptions: { compilerOptions: { scopeId: undefined, hoistStatic: false } }
  })
  return script.content
}

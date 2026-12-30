import path from 'node:path'
import { createReadStream, existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { defineConfig, transformWithOxc } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueJsx from '@vitejs/plugin-vue-jsx'
import legacyDemos from './plugin-legacy-demos.mjs'
import tdocPlugin from './plugin-tdoc/index.js'
import demoCatalog from './plugin-tdoc/demo-catalog.js'

const reactSourcePatterns = [
  /\/src\/demos\/.*\/react\.jsx$/,
  /\/legacy\/src\/.*\.[jt]sx$/,
  /\/packages\/tvision-charts-(?:react|component)\/src\/.*\.[jt]sx$/
]
const isReactSource = id => reactSourcePatterns.some(pattern => pattern.test(id))

const siteDir = fileURLToPath(new URL('.', import.meta.url))
const resolvePath = relativePath => path.resolve(siteDir, relativePath)

// https://vitejs.dev/config/
export default ({ command, mode }) => {
  const siteMode = process.env.SITE_MODE ?? 'production'
  if (siteMode !== 'preview' && siteMode !== 'production') {
    throw new Error('SITE_MODE must be "preview" or "production".')
  }

  const isDevServer = command === 'serve'
  const includeLegacy = isDevServer || process.env.SITE_INCLUDE_LEGACY === '1'
  const includeUnlisted = isDevServer || siteMode === 'preview'

  return defineConfig({
    base: '/',
    // 两个预览服务可同时启动，避免依赖预构建缓存相互覆盖。
    cacheDir: mode === 'dist' ? 'node_modules/.vite-dist' : 'node_modules/.vite',
    define: {
      __VUE_PROD_HYDRATION_MISMATCH_DETAILS__: false
    },
    resolve: {
      dedupe: ['vue', 'react', 'react-dom'],
      extensions: ['.js', '.ts', '.mjs', '.vue', '.jsx', '.tsx'],
      alias: {
        ...(mode === 'dist' ? {} : {
          'tvision-charts/dist/types/export': resolvePath('../packages/tvision-charts/src/export'),
          'tvision-charts': resolvePath('../packages/tvision-charts/src'),
          'tvision-charts-component': resolvePath('../packages/tvision-charts-component/src'),
          'tvision-charts-react': resolvePath('../packages/tvision-charts-react/src'),
          'tvision-charts-vue-next': resolvePath('../packages/tvision-charts-vue-next/src')
        }),
        '@': resolvePath('./src'),
        '@docs': resolvePath('./src/docs'),
        '@consts': resolvePath('./src/consts'),
        '@components': resolvePath('./src/components'),
        '@tvision': resolvePath('./docs'),
        '@tchart-demo': resolvePath('./src/pages/tchart/examples')
      }
    },
    build: {
      outDir: '_site',
      rolldownOptions: {
        input: {
          index: path.resolve(siteDir, 'index.html'),
          ...(includeLegacy && {
            legacyReact: path.resolve(siteDir, 'legacy/react/index.html'),
            legacyVue: path.resolve(siteDir, 'legacy/vue/index.html'),
            legacyComponent: path.resolve(siteDir, 'legacy/component/index.html')
          })
        }
      }
    },
    server: {
      host: '0.0.0.0',
      port: 10000,
      open: '/',
      https: false,
      fs: {
        strict: false
      }
    },
    plugins: [
      {
        name: 'local-example-screenshots',
        apply: 'serve',
        configureServer (server) {
          server.middlewares.use('/example-screenshots', (request, response, next) => {
            const object = (request.url || '').split('?')[0].slice(1)
            if (!/^[a-z0-9-]+\/(01-light|02-dark)\/[a-f0-9]{64}\.png$/.test(object)) return next()
            const file = path.resolve(siteDir, '../screenshot-output', object)
            if (!existsSync(file)) return next()
            response.setHeader('Content-Type', 'image/png')
            const stream = createReadStream(file)
            stream.on('error', error => response.destroy(error))
            stream.pipe(response)
          })
        }
      },
      vue({
        include: /(\.md|\.vue)$/,
        template: {
          compilerOptions: {
            isCustomElement: tag => tag.startsWith('td-') || (tag.startsWith('tvision-') && tag !== 'tvision-charts')
          }
        }
      }),
      {
        name: 'tvision-react-demos',
        enforce: 'pre',
        transform (source, id) {
          if (!isReactSource(id)) return
          return transformWithOxc(source, id, { lang: id.endsWith('.tsx') ? 'tsx' : 'jsx', jsx: { runtime: 'classic' } })
        }
      },
      vueJsx({ exclude: reactSourcePatterns }),
      legacyDemos(includeLegacy),
      demoCatalog(siteDir, includeUnlisted),
      tdocPlugin()
    ],
  })
}

import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig, transformWithEsbuild } from 'vite'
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
export default ({ command }) => {
  const siteMode = process.env.SITE_MODE ?? 'production'
  if (siteMode !== 'preview' && siteMode !== 'production') {
    throw new Error('SITE_MODE must be "preview" or "production".')
  }

  const isDevServer = command === 'serve'
  const includeLegacy = isDevServer || process.env.SITE_INCLUDE_LEGACY === '1'
  const includeUnlisted = isDevServer || siteMode === 'preview'

  return defineConfig({
    base: '/',
    assetsInclude: ['**/*.gltf', '**/*.glb', '**/*.hdr', '**/*.mov'],
    define: {
      __VUE_PROD_HYDRATION_MISMATCH_DETAILS__: false,
      __LEGACY_BASE__: JSON.stringify(process.env.LEGACY_BASE)
    },
    resolve: {
      dedupe: ['vue', 'react', 'react-dom'],
      extensions: ['.js', '.ts', '.mjs', '.vue', '.jsx', '.tsx'],
      alias: {
        'tvision-charts/dist/types/export': resolvePath('../packages/tvision-charts/src/export'),
        'tvision-charts': resolvePath('../packages/tvision-charts/src'),
        'tvision-charts-component': resolvePath('../packages/tvision-charts-component/src'),
        'tvision-charts-react': resolvePath('../packages/tvision-charts-react/src'),
        'tvision-charts-vue-next': resolvePath('../packages/tvision-charts-vue-next/src'),
        '@': resolvePath('./src'),
        '@docs': resolvePath('./src/docs'),
        '@consts': resolvePath('./src/consts'),
        '@components': resolvePath('./src/components'),
        '@tvision': resolvePath('./tvision-document'),
        '@tchart-demo': resolvePath('./src/pages/tchart/examples')
      }
    },
    build: {
      outDir: '_site',
      rollupOptions: {
        input: {
          index: path.resolve(siteDir, 'index.html'),
          contributor: path.resolve(siteDir, 'contributor.html'),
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
      vue({
        include: /(\.md|\.vue)$/,
        template: {
          compilerOptions: {
            isCustomElement: tag => tag.startsWith('td-') || (tag.startsWith('tvision-') && !['tvision-footer', 'tvision-charts'].includes(tag))
          }
        }
      }),
      {
        name: 'tvision-react-demos',
        enforce: 'pre',
        transform (source, id) {
          if (!isReactSource(id)) return
          return transformWithEsbuild(source, id, { loader: id.endsWith('.tsx') ? 'tsx' : 'jsx', jsx: 'transform' })
        }
      },
      vueJsx({ exclude: reactSourcePatterns }),
      legacyDemos(includeLegacy),
      demoCatalog(siteDir, includeUnlisted),
      tdocPlugin()
    ],
  })
}

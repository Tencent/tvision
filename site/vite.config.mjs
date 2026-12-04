import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig, transformWithEsbuild } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueJsx from '@vitejs/plugin-vue-jsx'
import legacyDemos from './plugin-legacy-demos.mjs'
import tdocPlugin from './plugin-tdoc/index.js'
import demoCatalog from './plugin-tdoc/demo-catalog.js'

const reactDemo = /\/(?:src\/demos\/.*\/react\.jsx|legacy\/src\/.*\.[jt]sx)$/

const siteDir = fileURLToPath(new URL('.', import.meta.url))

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
      alias: [
        // Use the local core without changing published package manifests.
        { find: /^tvision-charts$/, replacement: path.resolve(siteDir, '../packages/tvision-charts/dist/esm/index.js') },
        { find: '@', replacement: path.resolve(siteDir, './src') },
        { find: '@docs', replacement: path.resolve(siteDir, './src/docs') },
        { find: '@consts', replacement: path.resolve(siteDir, './src/consts') },
        { find: '@components', replacement: path.resolve(siteDir, './src/components') },
        { find: '@tvision', replacement: path.resolve(siteDir, './tvision-document') },
        { find: '@tchart-demo', replacement: path.resolve(siteDir, './src/pages/tchart/examples') }
      ]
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
          if (!reactDemo.test(id)) return
          return transformWithEsbuild(source, id, { loader: id.endsWith('.tsx') ? 'tsx' : 'jsx', jsx: 'transform' })
        }
      },
      vueJsx({ exclude: reactDemo }),
      legacyDemos(includeLegacy),
      demoCatalog(siteDir, includeUnlisted),
      tdocPlugin()
    ],
  })
}

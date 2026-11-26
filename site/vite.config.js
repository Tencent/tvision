import path from 'path'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueJsx from '@vitejs/plugin-vue-jsx'
import tdocPlugin from './plugin-tdoc/index.js'
import siteComponentImages from './plugin-site-component-images.js'

const publicPathMap = {
  production: '/'
}

// https://vitejs.dev/config/
export default ({ mode }) => {
  return defineConfig({
    base: publicPathMap[mode],
    assetsInclude: ['**/*.gltf', '**/*.glb', '**/*.hdr', '**/*.mov'],
    define: {
      __VUE_PROD_HYDRATION_MISMATCH_DETAILS__: false,
      __LEGACY_BASE__: JSON.stringify(process.env.LEGACY_BASE)
    },
    resolve: {
      extensions: ['.js', '.ts', '.mjs', '.vue'],
      alias: [
        // Use the local core without changing published package manifests.
        { find: /^tvision-charts$/, replacement: path.resolve(__dirname, '../packages/tvision-charts/dist/esm/index.js') },
        { find: '@', replacement: path.resolve(__dirname, './src') },
        { find: '@docs', replacement: path.resolve(__dirname, './src/docs') },
        { find: '@consts', replacement: path.resolve(__dirname, './src/consts') },
        { find: '@components', replacement: path.resolve(__dirname, './src/components') },
        { find: '@tvision', replacement: path.resolve(__dirname, './tvision-document') },
        { find: '@tchart-demo', replacement: path.resolve(__dirname, './src/pages/tchart/examples') }
      ]
    },
    build: {
      outDir: '_site',
      rollupOptions: {
        input: {
          index: path.resolve(__dirname, 'index.html'),
          contributor: path.resolve(__dirname, 'contributor.html')
        },
        output: {
          manualChunks (id) {
            if (id.includes('/node_modules/@tdesign/site-components/')) return 'site-components'
            if (id.includes('/node_modules/tdesign-icons-vue-next/')) return 'tdesign-icons'
            if (id.includes('/node_modules/tdesign-vue-next/')) return 'tdesign-vue'
            if (/\/node_modules\/(?:lodash-es|@popperjs\/core)\//.test(id)) return 'ui-utilities'
            if (/\/node_modules\/(?:@vue\/|vue\/|vue-router\/)/.test(id)) return 'vue'
          }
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
      siteComponentImages(),
      vue({
        include: /(\.md|\.vue)$/,
        template: {
          compilerOptions: {
            isCustomElement: tag => tag.startsWith('td-') || (tag.startsWith('tvision-') && !['tvision-footer', 'tvision-charts'].includes(tag))
          }
        }
      }),
      vueJsx(),
      tdocPlugin()
    ],
  })
}

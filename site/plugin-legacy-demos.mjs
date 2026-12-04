import { createReadStream, existsSync, readdirSync, readFileSync } from 'node:fs'
import { cp } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const fromSite = relative => fileURLToPath(new URL(relative, import.meta.url))
const fromReactPackage = createRequire(new URL('../packages/tvision-charts-react/package.json', import.meta.url))
const fromSitePackage = createRequire(import.meta.url)
const archiveModule = 'virtual:legacy-demos'
const routesModule = 'virtual:legacy-demo-routes'
const legacyPath = 'demos/legacy'

const mapDir = 'public/legacy/native/demo/data/'
const sharedMaps = [
  'china_map_geojson.202007211628.json',
  'hk_map_geojson_from_echarts.json',
  'world.json'
]

function scan (relative, extension, urlPrefix) {
  const root = fromSite(relative)
  return readdirSync(root, { recursive: true, withFileTypes: true })
    .filter(entry => entry.isFile() && entry.name.endsWith(extension))
    .map(entry => path.relative(root, path.join(entry.parentPath, entry.name)))
    .sort()
    .map(file => ({ file, href: urlPrefix + file.split(path.sep).map(encodeURIComponent).join('/') }))
}

export default function legacyDemos (includeLegacy) {
  const assets = includeLegacy ? {
    '/legacy/native/dist/umd/index.js': fromSite('../packages/tvision-charts/dist/umd/index.js'),
    '/legacy/react/dist/tvision-charts-react.min.js': fromSite('../packages/tvision-charts-react/dist/tvision-charts-react.min.js'),
    '/legacy/react/dist/react.production.min.js': fromReactPackage.resolve('react/umd/react.production.min.js'),
    '/legacy/react/dist/react-dom.production.min.js': fromReactPackage.resolve('react-dom/umd/react-dom.production.min.js'),
    '/legacy/vue/dist/tvision-charts-vue-next.min.js': fromSite('../packages/tvision-charts-vue-next/dist/tvision-charts-vue-next.min.js'),
    '/legacy/vue/dist/vue.global.prod.js': fromSitePackage.resolve('vue/dist/vue.global.prod.js')
  } : {}
  let publicDir
  return {
    name: 'tvision-legacy-demos',
    resolveId (id) {
      if (id === routesModule) return '\0' + id
      if (!includeLegacy) return
      if (id === archiveModule) return '\0' + id
      const map = id.replace(/^legacy-demo-data:/, '')
      if (map !== id && sharedMaps.includes(map)) return '\0legacy-demo-data:' + map + '.js'
    },
    load (id) {
      if (id === '\0' + routesModule) {
        return includeLegacy
          ? `export default [{
              path: '${legacyPath}',
              component: () => import('/src/pages/tchart/demos/legacy.vue'),
              meta: { documentTitle: '历史示例 - TVision' }
            }];`
          : 'export default [];'
      }
      if (!includeLegacy) return
      if (id.startsWith('\0legacy-demo-data:')) {
        return 'export default ' + readFileSync(fromSite(mapDir + id.slice('\0legacy-demo-data:'.length, -3)), 'utf8')
      }
      if (id !== '\0' + archiveModule) return
      const html = scan('public/legacy/native/demo', '.html', '/legacy/native/demo/')
      const snippets = scan('public/legacy/component/snippets', '.md', '/legacy/component/snippets/')
      const component = scan('src/legacy/component/examples', '.jsx', '/legacy/component/index.html?example=')
        .map(({ file, href }) => ({ file: file.slice(0, -4), href: href.slice(0, -4) }))
      return `export const component = ${JSON.stringify(component)}; export const html = ${JSON.stringify(html)}; export const snippets = ${JSON.stringify(snippets)};`
    },
    configResolved (config) {
      publicDir = config.publicDir
    },
    configureServer (server) {
      const { httpServer, config } = server
      httpServer?.once('listening', () => {
        const address = httpServer.address()
        if (!address || typeof address === 'string') return

        let host = address.address
        if (host === '0.0.0.0') host = '127.0.0.1'
        else if (host === '::') host = '::1'
        if (host.includes(':')) host = '[' + host + ']'

        const protocol = config.server.https ? 'https' : 'http'
        config.logger.info(`  ➜  历史示例: ${protocol}://${host}:${address.port}${config.base}tchart/${legacyPath}`)
      })

      server.middlewares.use((req, res, next) => {
        const pathname = req.url?.split('?')[0]
        if (!Object.hasOwn(assets, pathname) || !existsSync(assets[pathname])) return next()
        res.setHeader('Content-Type', 'text/javascript; charset=utf-8')
        createReadStream(assets[pathname]).on('error', next).pipe(res)
      })
    },
    generateBundle () {
      if (!includeLegacy) return
      for (const [url, file] of Object.entries(assets)) {
        this.emitFile({ type: 'asset', fileName: url.slice(1), source: readFileSync(file) })
      }
    },
    async writeBundle ({ dir }) {
      if (includeLegacy || !publicDir) return
      const legacyDir = path.join(publicDir, 'legacy')
      // Vite copies the whole public directory by default.
      await cp(publicDir, dir, {
        recursive: true,
        filter: source => source !== legacyDir
      })
    }
  }
}

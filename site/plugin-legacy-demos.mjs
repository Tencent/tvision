import { createReadStream, existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { cp } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import sirv from 'sirv'

const fromSite = relative => fileURLToPath(new URL(relative, import.meta.url))
const fromReactPackage = createRequire(new URL('../packages/tvision-charts-react/package.json', import.meta.url))
const fromSitePackage = createRequire(import.meta.url)
const archiveModule = 'virtual:legacy-demos'
const routesModule = 'virtual:legacy-demo-routes'
const legacyPath = 'demos/legacy'

const staticDir = fromSite('legacy/static')
const mapDir = path.join(staticDir, 'native/demo/data')
const sharedMaps = [
  'china_map_geojson.202007211628.json',
  'hk_map_geojson_from_echarts.json',
  'world.json'
]

function scan (root, extension, urlPrefix) {
  return readdirSync(root, { recursive: true, withFileTypes: true })
    .filter(entry => entry.isFile() && entry.name.endsWith(extension))
    .map(entry => path.relative(root, path.join(entry.parentPath, entry.name)))
    .sort()
    .map(file => ({ file, href: urlPrefix + file.split(path.sep).map(encodeURIComponent).join('/') }))
}

function escapeHtml (value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

function encodeUrlPath (pathname) {
  return pathname.split('/').map(encodeURIComponent).join('/')
}

function renderDirectoryListing (dir, urlPath) {
  const entries = readdirSync(dir, { withFileTypes: true })
    .filter(entry => !entry.name.startsWith('.'))
    .sort((a, b) => {
      if (a.isDirectory() !== b.isDirectory()) return a.isDirectory() ? -1 : 1
      return a.name.localeCompare(b.name)
    })
  const baseHref = encodeUrlPath(urlPath.replace(/\/+$/, ''))
  const parentPath = urlPath.replace(/\/+$/, '').slice(0, urlPath.replace(/\/+$/, '').lastIndexOf('/'))
  const parentHref = parentPath ? encodeUrlPath(parentPath) + '/' : ''
  const items = entries.map(entry => {
    const suffix = entry.isDirectory() ? '/' : ''
    const href = `${baseHref}/${encodeURIComponent(entry.name)}${suffix}`
    return `<li><a href="${escapeHtml(href)}">${escapeHtml(entry.name)}${suffix}</a></li>`
  })
  const parentItem = parentHref ? `<li><a href="${escapeHtml(parentHref)}">../</a></li>` : ''
  const displayPath = escapeHtml(urlPath.replace(/\/+$/, '') + '/')
  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<title>Index of ${displayPath}</title>
<style>
body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; margin: 32px; color: #1f2328; }
h1 { font-size: 18px; font-weight: 600; margin: 0 0 16px; }
ul { list-style: none; padding: 0; margin: 0; }
li { padding: 4px 0; }
a { color: #0969da; text-decoration: none; }
a:hover { text-decoration: underline; }
</style>
</head>
<body>
<h1>Index of ${displayPath}</h1>
<ul>
${parentItem}
${items.join('\n')}
</ul>
</body>
</html>`
}

export function createLegacyDemoDirectoryMiddleware (staticDir) {
  const demoRoot = path.resolve(staticDir, 'native/demo')
  return (req, res, next) => {
    if (req.method !== 'GET' && req.method !== 'HEAD') return next()
    const rawPathname = (req.url || '').split('?')[0]
    let pathname
    try {
      pathname = decodeURIComponent(rawPathname)
    } catch {
      return next()
    }
    if (pathname !== '/native/demo' && !pathname.startsWith('/native/demo/')) return next()
    const normalized = pathname.replace(/\/+$/, '')
    const target = path.resolve(demoRoot, '.' + normalized.slice('/native/demo'.length))
    const relative = path.relative(demoRoot, target)
    if (relative.startsWith('..') || path.isAbsolute(relative)) return next()
    let isDirectory = false
    try {
      isDirectory = existsSync(target) && statSync(target).isDirectory()
    } catch {
      isDirectory = false
    }
    if (!isDirectory) return next()
    if (existsSync(path.join(target, 'index.html'))) return next()
    const html = renderDirectoryListing(target, '/legacy' + normalized)
    res.statusCode = 200
    res.setHeader('Content-Type', 'text/html; charset=utf-8')
    res.setHeader('Cache-Control', 'no-store')
    if (req.method === 'HEAD') return res.end()
    res.end(html)
  }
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
        return 'export default ' + readFileSync(path.join(mapDir, id.slice('\0legacy-demo-data:'.length, -3)), 'utf8')
      }
      if (id !== '\0' + archiveModule) return
      const html = scan(path.join(staticDir, 'native/demo'), '.html', '/legacy/native/demo/')
      const snippets = scan(path.join(staticDir, 'component/snippets'), '.md', '/legacy/component/snippets/')
      const component = scan(fromSite('legacy/src/component/examples'), '.jsx', '/legacy/component/index.html?example=')
        .map(({ file, href }) => ({ file: file.slice(0, -4), href: href.slice(0, -4) }))
      return `export const component = ${JSON.stringify(component)}; export const html = ${JSON.stringify(html)}; export const snippets = ${JSON.stringify(snippets)};`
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

      server.middlewares.use('/legacy', (req, res, next) => {
        const pathname = '/legacy' + req.url.split('?')[0]
        if (!Object.hasOwn(assets, pathname) || !existsSync(assets[pathname])) return next()
        res.setHeader('Content-Type', 'text/javascript; charset=utf-8')
        createReadStream(assets[pathname]).on('error', next).pipe(res)
      })
      server.middlewares.use('/legacy', createLegacyDemoDirectoryMiddleware(staticDir))
      server.middlewares.use('/legacy', sirv(staticDir, { dev: true, extensions: [] }))
    },
    generateBundle () {
      if (!includeLegacy) return
      for (const [url, file] of Object.entries(assets)) {
        this.emitFile({ type: 'asset', fileName: url.slice(1), source: readFileSync(file) })
      }
    },
    async writeBundle ({ dir }) {
      if (includeLegacy) await cp(staticDir, path.join(dir, 'legacy'), { recursive: true })
    }
  }
}

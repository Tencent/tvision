import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { afterEach, expect, test } from 'vitest'
import { createLegacyDemoDirectoryMiddleware } from '../../plugin-legacy-demos.mjs'

const tempDirs: string[] = []

function createStaticDir () {
  const root = mkdtempSync(path.join(tmpdir(), 'tvision-legacy-'))
  tempDirs.push(root)
  const demoDir = path.join(root, 'native/demo')
  mkdirSync(path.join(demoDir, 'line'), { recursive: true })
  writeFileSync(path.join(demoDir, 'line/a.html'), '<html></html>')
  writeFileSync(path.join(demoDir, 'line/b 副本.html'), '<html></html>')
  mkdirSync(path.join(demoDir, 'line/nested'), { recursive: true })
  writeFileSync(path.join(demoDir, 'index.html'), '<html></html>')
  mkdirSync(path.join(root, 'component'), { recursive: true })
  return root
}

function request (staticDir: string, url: string, method = 'GET') {
  const middleware = createLegacyDemoDirectoryMiddleware(staticDir)
  const result = { status: 0, headers: {} as Record<string, string>, body: '', nextCalled: false }
  const res = {
    statusCode: 200,
    setHeader (name: string, value: string) { result.headers[name.toLowerCase()] = value },
    end (body = '') { result.body = body; result.status = this.statusCode }
  }
  middleware({ method, url }, res, () => { result.nextCalled = true })
  return result
}

afterEach(() => {
  while (tempDirs.length) rmSync(tempDirs.pop()!, { recursive: true, force: true })
})

test('lists files for a directory under /legacy/native/demo without falling through', () => {
  const staticDir = createStaticDir()
  const result = request(staticDir, '/native/demo/line')

  expect(result.nextCalled).toBe(false)
  expect(result.status).toBe(200)
  expect(result.headers['content-type']).toContain('text/html')
  expect(result.body).toContain('Index of /legacy/native/demo/line/')
  expect(result.body).toContain('href="/legacy/native/demo/line/nested/"')
  expect(result.body).toContain('href="/legacy/native/demo/line/a.html"')
  expect(result.body).toContain('href="/legacy/native/demo/line/b%20%E5%89%AF%E6%9C%AC.html"')
  expect(result.body).toContain('href="/legacy/native/demo/"')
})

test('lets directories with index.html and file requests fall through to existing handlers', () => {
  const staticDir = createStaticDir()

  expect(request(staticDir, '/native/demo').nextCalled).toBe(true)
  expect(request(staticDir, '/native/demo/').nextCalled).toBe(true)
  expect(request(staticDir, '/native/demo/line/a.html').nextCalled).toBe(true)
})

test('does not intercept directories outside /legacy/native/demo or path traversal', () => {
  const staticDir = createStaticDir()

  expect(request(staticDir, '/component').nextCalled).toBe(true)
  expect(request(staticDir, '/native/demo/../../component').nextCalled).toBe(true)
  expect(request(staticDir, '/native/demo/%2e%2e/%2e%2e/component').nextCalled).toBe(true)
  expect(request(staticDir, '/native/demo/line', 'POST').nextCalled).toBe(true)
})

test('handles HEAD requests without a body', () => {
  const staticDir = createStaticDir()
  const result = request(staticDir, '/native/demo/line', 'HEAD')

  expect(result.nextCalled).toBe(false)
  expect(result.status).toBe(200)
  expect(result.body).toBe('')
})

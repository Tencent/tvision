export const maxEditorTextBytes = 1024 * 1024

export async function unpackEditorText (value) {
  if (!value) return ''
  if (typeof value !== 'string' || value.length > maxEditorTextBytes) throw new Error('链接里的配置过大或格式无效。')

  const bytes = Uint8Array.from(atob(value.replace(/ /g, '+').replace(/-/g, '+').replace(/_/g, '/')), char => char.charCodeAt(0))
  const reader = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip')).getReader()
  const decoder = new TextDecoder()
  let length = 0
  let text = ''
  try {
    while (true) {
      const { done, value: chunk } = await reader.read()
      if (done) return text + decoder.decode()
      length += chunk.byteLength
      if (length > maxEditorTextBytes) {
        await reader.cancel()
        throw new Error('链接里的配置过大。')
      }
      text += decoder.decode(chunk, { stream: true })
    }
  } finally {
    reader.releaseLock()
  }
}

export function describeOptions (options, indent = 2) {
  const functions = new Map()
  const text = JSON.stringify(options, (_, value) => {
    if (typeof value !== 'function') return value
    const source = value.toString()
    functions.set(source, value)
    return source
  }, indent)
  return { text, functions }
}

export async function packEditorText (text) {
  const data = new Blob([text])
  if (data.size > maxEditorTextBytes) throw new Error('配置过大，无法生成分享链接。')
  const stream = data.stream().pipeThrough(new CompressionStream('gzip'))
  const bytes = new Uint8Array(await new Response(stream).arrayBuffer())
  let binary = ''
  for (const byte of bytes) binary += String.fromCharCode(byte)
  const encoded = btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
  if (encoded.length > maxEditorTextBytes) throw new Error('配置过大，无法生成分享链接。')
  return encoded
}

export async function editorSnapshotLocation (router, demo, framework, { options, demoCode } = {}, signal) {
  const route = {
    name: 'chart-editor',
    params: { category: demo.category, slug: demo.slug },
    query: { framework }
  }
  const [packedOptions, packedSource] = await Promise.all([
    options || packDefaultOptions(demo, signal),
    demoCode || demo.loadSource(framework).then(packEditorText)
  ])
  const payload = { options: packedOptions, demoCode: packedSource }
  const queryLocation = { ...route, query: { ...route.query, ...payload } }

  // Oversized snapshots stay in the fragment so the server receives only the short path.
  return router.resolve(queryLocation).href.length <= 6000
    ? queryLocation
    : { ...route, hash: '#' + new URLSearchParams(payload) }
}

async function packDefaultOptions (demo, signal) {
  const [firstCase] = await demo.loadCases()
  if (!firstCase) throw new Error('找不到该示例的默认配置。')
  const snapshot = await demo.prepareOptions(firstCase.options, signal)
  if (!snapshot) throw new Error('无法加载示例数据。')
  return packEditorText(describeOptions(snapshot, 0).text)
}

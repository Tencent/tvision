const maxTextBytes = 1024 * 1024

export async function unpackEditorText (value) {
  if (!value) return ''
  if (typeof value !== 'string' || value.length > maxTextBytes) throw new Error('链接里的配置过大或格式无效。')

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
      if (length > maxTextBytes) {
        await reader.cancel()
        throw new Error('链接里的配置过大。')
      }
      text += decoder.decode(chunk, { stream: true })
    }
  } finally {
    reader.releaseLock()
  }
}

export async function packEditorText (text) {
  const data = new Blob([text])
  if (data.size > maxTextBytes) throw new Error('配置过大，无法生成分享链接。')
  const stream = data.stream().pipeThrough(new CompressionStream('gzip'))
  const bytes = new Uint8Array(await new Response(stream).arrayBuffer())
  let binary = ''
  for (const byte of bytes) binary += String.fromCharCode(byte)
  const encoded = btoa(binary)
  if (encoded.length > maxTextBytes) throw new Error('配置过大，无法生成分享链接。')
  return encoded
}

export function describeOptions (options) {
  const functions = new Map()
  const text = JSON.stringify(options, (_, value) => {
    if (typeof value !== 'function') return value
    const source = value.toString()
    functions.set(source, value)
    return source
  }, 2)
  return { text, functions }
}

function decodeLiteral (text) {
  return text.replace(/\\u([\da-f]{4})/gi, (_, code) => String.fromCharCode(parseInt(code, 16)))
}

function simpleFormatter (source) {
  // Old links store simple arrow formatters as strings. Treat them as text templates.
  const match = source.match(/^\s*(?:\(([$\w]+)\)|([$\w]+))\s*=>\s*\x60([^\x60$]*)\$\{\s*([$\w]+)\s*\}([^\x60$]*)\x60\s*;?\s*$/)
  if (!match || (match[1] || match[2]) !== match[4]) return source

  const prefix = decodeLiteral(match[3])
  const suffix = decodeLiteral(match[5])
  return value => prefix + value + suffix
}

export function parseEditorOptions (text, functions) {
  const options = JSON.parse(text, (key, value) => {
    if (key === '__proto__' || key === 'constructor' || key === 'prototype') return undefined
    if (typeof value !== 'string') return value
    if (functions.has(value)) return functions.get(value)
    return key === 'formatter' ? simpleFormatter(value) : value
  })
  if (options === null || Array.isArray(options) || typeof options !== 'object') {
    throw new Error('配置必须是 JSON 对象。')
  }
  return options
}

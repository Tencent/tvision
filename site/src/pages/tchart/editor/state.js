import { parse } from 'acorn'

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

export function formatEditorDraft (text, functions) {
  const isIdentifier = /^[$_a-z][$_a-z\d]*$/i
  const format = (value, level, key) => {
    if (typeof value === 'string') {
      if (functions.has(value)) return value
      if (key === 'formatter' && typeof simpleFormatter(value) === 'function') {
        return value.replace(/\\u([\da-f]{4})/gi, (match, code) =>
          parseInt(code, 16) > 127 ? decodeLiteral(match) : match
        )
      }
      const literal = JSON.stringify(value).slice(1, -1).replace(/\\"/g, '"')
      return "'" + literal.replace(/'/g, "\\'") + "'"
    }
    if (value === null || typeof value !== 'object') return JSON.stringify(value)

    const isArray = Array.isArray(value)
    const indent = '  '.repeat(level + 1)
    const values = isArray
      ? value.map(item => format(item, level + 1))
      : Object.entries(value).map(([key, item]) =>
        (isIdentifier.test(key) ? key : JSON.stringify(key)) + ': ' + format(item, level + 1, key)
      )
    const [open, close] = isArray ? ['[', ']'] : ['{', '}']
    return values.length ? open + '\n' + indent + values.join(',\n' + indent) + '\n' + '  '.repeat(level) + close : open + close
  }
  return 'options = ' + format(JSON.parse(text), 0)
}

export function parseEditorDraft (draft, functions) {
  if (new Blob([draft]).size > maxTextBytes) throw new Error('配置过大。')
  const body = draft.trim().replace(/^options\s*=\s*/, '').replace(/;\s*$/, '')
  const expression = '(' + body + '\n)'
  const ast = parse(expression, { ecmaVersion: 'latest' })
  if (ast.body.length !== 1) throw new Error('配置必须是对象字面量。')

  // Accept data literals and the same formatter strings supported by shared URLs.
  function read (node, key) {
    switch (node.type) {
    case 'Literal':
      if (!node.regex && typeof node.value !== 'bigint') return node.value
      break
    case 'ArrayExpression':
      return node.elements.map(item => item ? read(item) : null)
    case 'ObjectExpression':
      return Object.fromEntries(node.properties.map(property => {
        if (property.type !== 'Property' || property.computed || property.shorthand || property.kind !== 'init') {
          throw new Error('请使用普通对象属性。')
        }
        const name = property.key.type === 'Identifier' ? property.key.name : String(property.key.value)
        return [name, read(property.value, name)]
      }))
    case 'UnaryExpression':
      if (node.argument.type === 'Literal' && typeof node.argument.value === 'number' && ['+', '-'].includes(node.operator)) {
        return node.operator === '-' ? -node.argument.value : node.argument.value
      }
      break
    case 'ArrowFunctionExpression':
    case 'FunctionExpression': {
      const value = expression.slice(node.start, node.end)
      if (functions.has(value) || (key === 'formatter' && typeof simpleFormatter(value) === 'function')) return value
      break
    }
    }
    throw new Error('请使用普通数据或简单的标签格式化函数。')
  }

  return parseEditorOptions(JSON.stringify(read(ast.body[0].expression)), functions)
}

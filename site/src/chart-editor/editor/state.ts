import { parse, type Expression, type SpreadElement } from 'acorn'

import { maxEditorTextBytes } from '../snapshot'

type Formatters = ReadonlyMap<string, unknown>

function decodeLiteral (text: string) {
  return text.replace(/\\u([\da-f]{4})/gi, (_, code) => String.fromCharCode(parseInt(code, 16)))
}

function simpleFormatter (source: string) {
  // Old links store simple arrow formatters as strings. Treat them as text templates.
  const match = source.match(/^\s*(?:\(([$\w]+)\)|([$\w]+))\s*=>\s*\x60([^\x60$]*)\$\{\s*([$\w]+)\s*\}([^\x60$]*)\x60\s*;?\s*$/)
  if (!match || (match[1] || match[2]) !== match[4]) return source

  const prefix = decodeLiteral(match[3])
  const suffix = decodeLiteral(match[5])
  return (value: unknown) => prefix + value + suffix
}

export function parseEditorOptions (text: string, functions: Formatters): Record<string, unknown> {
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

export function formatEditorDraft (text: string, functions: Formatters) {
  const isIdentifier = /^[$_a-z][$_a-z\d]*$/i
  const format = (value: unknown, level: number, key?: string): string => {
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
  const options = JSON.parse(text)
  const draft = format(options, 0)
  return new Blob([draft]).size <= maxEditorTextBytes ? draft : JSON.stringify(options)
}

export function parseEditorDraft (draft: string, functions: Formatters) {
  if (new Blob([draft]).size > maxEditorTextBytes) throw new Error('配置过大。')
  const body = draft.trim().replace(/^options\s*=\s*/, '').replace(/;\s*$/, '')
  const expression = '(' + body + '\n)'
  const ast = parse(expression, { ecmaVersion: 'latest' })
  if (ast.body.length !== 1 || ast.body[0].type !== 'ExpressionStatement') throw new Error('配置必须是对象字面量。')

  // Accept data literals and the same formatter strings supported by shared URLs.
  function read (node: Expression | SpreadElement, key?: string): unknown {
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
        const { key } = property
        if (key.type !== 'Identifier' && key.type !== 'Literal') throw new Error('请使用普通对象属性。')
        const name = key.type === 'Identifier' ? key.name : String(key.value)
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

export function inlineDemoOptions (source, options) {
  const imports = /^import \{ [^\n]+ \} from ['"]\.\/options(?:\.ts)?['"];?$/m
  const definitions = options.trim().replace(/^export /gm, '')
  return source.replace(imports, () => definitions)
}

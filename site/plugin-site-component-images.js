export default function siteComponentImages () {
  return {
    name: 'tvision-site-component-images',
    apply: 'build',
    enforce: 'pre',
    transform (code, id) {
      if (!id.endsWith('/@tdesign/site-components/lib/site.es.js')) return

      // The bundled site components embed several large PNGs in the startup module.
      let image = 0
      const output = code.replace(/(["'])data:image\/png;base64,([A-Za-z0-9+/=]{65536,})\1/g, (_, quote, data) => {
        const reference = this.emitFile({
          type: 'asset',
          name: `tdesign-site-image-${++image}.png`,
          source: Buffer.from(data, 'base64')
        })
        return `import.meta.ROLLUP_FILE_URL_${reference}`
      })

      if (image) return { code: output, map: null }
    }
  }
}

import path from 'node:path'
import mdToVue from './md-to-vue.js'
import { expandDemoReferences, readDemoReferences } from './demo-references.js'

export default {
  before ({ source, file }) {
    return expandDemoReferences(source, file, path.resolve(__dirname, '../src/demos'))
  },

  render ({ source, file, md }) {
    return mdToVue({
      md,
      file,
      source,
      hasDemos: readDemoReferences(source).length > 0
    })
  }
}

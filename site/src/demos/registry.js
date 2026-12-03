import { defineAsyncComponent } from 'vue'

const entries = import.meta.glob('./*/*/preview.vue')
const categories = new Map()

for (const [file, load] of Object.entries(entries)) {
  const [, category, slug] = file.split('/')
  if (!categories.has(category)) categories.set(category, new Map())
  categories.get(category).set(slug, defineAsyncComponent(load))
}

export default categories

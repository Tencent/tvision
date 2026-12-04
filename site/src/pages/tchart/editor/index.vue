<template>
  <main class="chart-editor">
    <header class="chart-editor__heading">
      <div>
        <h1>图表配置</h1>
        <p>{{ category }} / {{ slug }} · {{ frameworkLabel }}</p>
      </div>
      <t-button v-if="options" variant="outline" @click="copyLink">复制配置链接</t-button>
    </header>

    <p v-if="loading" role="status">正在加载配置…</p>
    <p v-if="loadError" role="alert">{{ loadError }}</p>

    <div v-if="options" class="chart-editor__workspace">
      <div class="chart-editor__preview">
        <DemoViewport>
          <EditorPreview :framework="framework" :chart-type="chartType" :options="options" :theme="theme" />
        </DemoViewport>
      </div>

      <div class="chart-editor__config">
        <label for="chart-editor-options">图表配置（JSON）</label>
        <textarea id="chart-editor-options" v-model="draft" rows="20" spellcheck="false" />
        <p v-if="editError" role="alert">{{ editError }}</p>
        <div class="chart-editor__actions">
          <t-button @click="applyOptions">应用配置</t-button>
          <t-button variant="outline" @click="resetOptions">恢复初始配置</t-button>
        </div>
        <details v-if="source">
          <summary>示例源码</summary>
          <pre><code>{{ source }}</code></pre>
        </details>
      </div>
    </div>
  </main>
</template>

<script setup>
/* global defineProps */
import { computed, inject, ref, shallowRef, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { MessagePlugin } from 'tdesign-vue-next'
import DemoViewport from '@/components/demo-viewport.vue'
import { normalizeFramework } from '@/utils/chart-framework'
import { inlineDemoOptions } from '@/utils/demo-source'
import EditorPreview from './preview.vue'
import { describeOptions, packEditorText, parseEditorOptions, unpackEditorText } from './state'

const props = defineProps({
  category: { type: String, required: true },
  slug: { type: String, required: true }
})

const optionEntries = import.meta.glob('@/demos/*/*/options.ts', { import: 'createOptions' })
const demoSources = import.meta.glob('@/demos/*/*/{native.js,vue.vue,react.jsx,options.ts}', {
  import: 'default',
  query: '?raw'
})
const sourceFiles = { native: 'native.js', vue: 'vue.vue', react: 'react.jsx' }
const chartTypes = {
  area: 'line',
  column: 'bar',
  hbar: 'HBar',
  heatmap: 'heatMap',
  'line-column': 'line',
  'liquid-fill': 'liquidFill',
  ring: 'pie',
  rose: 'pie',
  waterfall: 'bar'
}
const route = useRoute()
const router = useRouter()
const siteTheme = inject('siteTheme')
const framework = computed(() => route.query.framework === 'vue3' ? 'vue' : normalizeFramework(route.query.framework))
const theme = computed(() => siteTheme.value === 'dark' ? 'tvision.dark' : 'tvision')
const chartType = computed(() => chartTypes[props.category] || props.category)
const frameworkLabel = computed(() => ({ native: '原生', vue: 'Vue 3', react: 'React' })[framework.value])

const loading = ref(true)
const loadError = ref('')
const editError = ref('')
const source = ref('')
const draft = ref('')
const options = shallowRef()
let initialText = ''
let appliedText = ''
let localFunctions = new Map()

function findDemoRoot () {
  const slug = props.slug.replace(/[A-Z]/g, letter => '-' + letter.toLowerCase())
  return '/src/demos/' + props.category + '/' + slug
}

watch(() => route.fullPath, async (_, __, onCleanup) => {
  let current = true
  onCleanup(() => { current = false })

  loading.value = true
  loadError.value = ''
  editError.value = ''
  source.value = ''
  options.value = null
  const root = findDemoRoot()
  try {
    const factory = await optionEntries[root + '/options.ts']?.()
    const defaults = factory ? describeOptions(factory()) : { text: '', functions: new Map() }
    const shared = route.query.options
    const text = shared ? await unpackEditorText(shared) : defaults.text
    if (!text) throw new Error('找不到该示例的配置。')
    const parsed = parseEditorOptions(text, defaults.functions)
    if (!current) return
    localFunctions = defaults.functions
    initialText = text
    appliedText = text
    draft.value = text
    options.value = parsed
    loading.value = false
  } catch (error) {
    if (!current) return
    loadError.value = '无法打开图表配置。' + (error.message || '')
    loading.value = false
    return
  }

  try {
    const code = route.query.demoCode
    const loadEntry = demoSources[root + '/' + sourceFiles[framework.value]]
    const loadOptions = demoSources[root + '/options.ts']
    let text = ''
    if (code) {
      text = await unpackEditorText(code)
    } else if (loadEntry && loadOptions) {
      const [entry, config] = await Promise.all([loadEntry(), loadOptions()])
      text = inlineDemoOptions(entry, config)
    }
    if (current) source.value = text
  } catch {
    if (current) MessagePlugin.warning('示例源码读取失败')
  }
}, { immediate: true })

function applyOptions () {
  try {
    options.value = parseEditorOptions(draft.value, localFunctions)
    appliedText = draft.value
    editError.value = ''
  } catch {
    editError.value = '配置格式有误，请检查 JSON。'
  }
}

function resetOptions () {
  draft.value = initialText
  applyOptions()
}

async function createShareUrl () {
  const [packedOptions, packedCode] = await Promise.all([
    packEditorText(appliedText),
    source.value ? packEditorText(source.value) : undefined
  ])
  const href = router.resolve({
    name: 'chart-editor',
    params: { category: props.category, slug: props.slug },
    query: { framework: framework.value, options: packedOptions, demoCode: packedCode }
  }).href
  return new URL(href, location.origin).href
}

async function copyLink () {
  try {
    const url = createShareUrl()
    if (navigator.clipboard?.write && typeof ClipboardItem !== 'undefined') {
      const text = url.then(value => new Blob([value], { type: 'text/plain' }))
      await navigator.clipboard.write([new ClipboardItem({ 'text/plain': text })])
    } else {
      await navigator.clipboard.writeText(await url)
    }
    MessagePlugin.success('配置链接已复制')
  } catch (error) {
    MessagePlugin.error(error.message || '复制配置链接失败')
  }
}
</script>

<style scoped>
.chart-editor {
  box-sizing: border-box;
  max-width: 1440px;
  min-height: 100vh;
  margin-inline: auto;
  padding: clamp(16px, 4vw, 40px);
  color: var(--td-text-color-primary);
}

.chart-editor__heading,
.chart-editor__actions {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px 16px;
}

.chart-editor__heading {
  justify-content: space-between;
  margin-bottom: 20px;
}

.chart-editor__heading :is(h1, p) {
  margin: 0;
}

.chart-editor__heading p {
  margin-top: 6px;
  color: var(--td-text-color-secondary);
}

.chart-editor__workspace {
  display: grid;
  grid-template-columns: minmax(0, 1.5fr) minmax(0, 1fr);
  align-items: start;
  gap: 16px;
}

.chart-editor__preview,
.chart-editor__config {
  overflow: hidden;
  border: 1px solid var(--td-component-border);
  border-radius: var(--td-radius-medium);
  background: var(--td-bg-color-container);
}

.chart-editor__config {
  display: grid;
  gap: 12px;
  padding: 16px;
}

.chart-editor__config textarea,
.chart-editor__config pre {
  box-sizing: border-box;
  width: 100%;
  margin: 0;
  padding: 12px;
  border: 1px solid var(--td-component-border);
  border-radius: var(--td-radius-medium);
  background: var(--td-bg-color-secondarycontainer);
  color: inherit;
  font-family: ui-monospace, monospace;
}

.chart-editor__config textarea {
  min-height: 12rem;
  resize: vertical;
}

.chart-editor__config pre {
  max-height: 24rem;
  overflow: auto;
}

.chart-editor__config summary {
  margin-bottom: 8px;
  cursor: pointer;
}

@media (max-width: 880px) {
  .chart-editor__workspace {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>

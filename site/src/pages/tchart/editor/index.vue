<template>
  <main class="chart-editor">
    <tvision-header class="chart-editor__header" framework="site" :disabledTheme.prop="false" />

    <p v-if="loading" role="status">正在加载配置…</p>
    <p v-if="loadError" role="alert">{{ loadError }}</p>

    <div v-if="options" class="chart-editor__workspace">
      <EditorPreview :framework="framework" :chart-type="chartType" :options="options" :theme="theme" />

      <div class="chart-editor__config">
        <div class="chart-editor__toolbar">
          <div ref="tabs" class="chart-editor__tabs" role="tablist" aria-label="编辑器视图">
            <button
              id="editor-config-tab"
              type="button"
              role="tab"
              :aria-selected="tab === 'config'"
              :tabindex="tab === 'config' ? 0 : -1"
              aria-controls="editor-config-panel"
              @click="tab = 'config'"
              @keydown.left.right.prevent="switchTab('source')"
            >
              编辑配置
            </button>
            <button
              id="editor-source-tab"
              type="button"
              role="tab"
              :aria-selected="tab === 'source'"
              :tabindex="tab === 'source' ? 0 : -1"
              aria-controls="editor-source-panel"
              @click="tab = 'source'"
              @keydown.left.right.prevent="switchTab('config')"
            >
              完整代码
            </button>
          </div>
          <div v-if="tab === 'config'" class="chart-editor__actions">
            <t-tooltip content="复制配置" placement="top">
              <button type="button" class="chart-editor__copy" aria-label="复制配置" @click="copyOptions">
                <CopyIcon aria-hidden="true" />
              </button>
            </t-tooltip>
            <t-button size="small" @click="applyOptions">立即运行</t-button>
          </div>
        </div>

        <section
          v-show="tab === 'config'"
          id="editor-config-panel"
          class="chart-editor__panel"
          role="tabpanel"
          aria-labelledby="editor-config-tab"
        >
          <textarea v-model="draft" aria-label="图表配置" spellcheck="false" />
          <p v-if="editError" role="alert">{{ editError }}</p>
        </section>
        <section
          v-show="tab === 'source'"
          id="editor-source-panel"
          class="chart-editor__panel"
          role="tabpanel"
          aria-labelledby="editor-source-tab"
        >
          <textarea :value="source" aria-label="完整示例代码" readonly spellcheck="false" />
        </section>
      </div>
    </div>
  </main>
</template>

<script setup>
/* global defineProps */
import { computed, inject, nextTick, ref, shallowRef, watch } from 'vue'
import { CopyIcon } from 'tdesign-icons-vue-next'
import { useRoute } from 'vue-router'
import { MessagePlugin } from 'tdesign-vue-next'
import { normalizeFramework } from '@/utils/chart-framework'
import { inlineDemoOptions } from '@/utils/demo-source'
import EditorPreview from './preview.vue'
import { describeOptions, formatEditorDraft, parseEditorDraft, parseEditorOptions, unpackEditorText } from './state'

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
const siteTheme = inject('siteTheme')
const framework = computed(() => route.query.framework === 'vue3' ? 'vue' : normalizeFramework(route.query.framework))
const theme = computed(() => siteTheme.value === 'dark' ? 'tvision.dark' : 'tvision')
function toSlug (value) {
  return value.replace(/[A-Z]/g, letter => '-' + letter.toLowerCase())
}

const category = computed(() => toSlug(props.category))
const chartType = computed(() => chartTypes[category.value] || category.value)

const loading = ref(true)
const loadError = ref('')
const editError = ref('')
const source = ref('')
const draft = ref('')
const options = shallowRef()
const tab = ref('config')
const tabs = ref()
let localFunctions = new Map()

function findDemoRoot () {
  return '/src/demos/' + category.value + '/' + toSlug(props.slug)
}

watch(() => route.fullPath, async (_, __, onCleanup) => {
  let current = true
  onCleanup(() => { current = false })

  loading.value = true
  loadError.value = ''
  editError.value = ''
  source.value = ''
  options.value = null
  tab.value = 'config'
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
    draft.value = formatEditorDraft(text, localFunctions)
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

async function switchTab (value) {
  tab.value = value
  await nextTick()
  tabs.value?.querySelector('[aria-selected="true"]')?.focus()
}

function applyOptions () {
  try {
    options.value = parseEditorDraft(draft.value, localFunctions)
    editError.value = ''
  } catch (error) {
    editError.value = error instanceof SyntaxError ? '配置语法有误。' : error.message
  }
}

async function copyOptions () {
  try {
    await navigator.clipboard.writeText(draft.value.replace(/^options\s*=\s*/, ''))
    MessagePlugin.success('配置已复制')
  } catch {
    MessagePlugin.error('复制配置失败')
  }
}
</script>

<style scoped>
.chart-editor {
  box-sizing: border-box;
  min-height: 100vh;
  padding: 80px 15px 15px;
  background: var(--td-bg-color-page);
  color: var(--td-text-color-primary);
}

.chart-editor__header {
  position: fixed;
  inset: 0 0 auto;
  z-index: 999;
}

.chart-editor__workspace {
  display: grid;
  grid-template-columns: minmax(0, 55fr) minmax(0, 45fr);
  height: calc(100dvh - 95px);
  min-height: 400px;
  background: var(--td-bg-color-container);
}

.chart-editor__config {
  display: flex;
  min-width: 0;
  flex-direction: column;
  border-left: 1px solid var(--td-component-border);
}

.chart-editor__toolbar,
.chart-editor__tabs,
.chart-editor__actions {
  display: flex;
  align-items: center;
}

.chart-editor__toolbar {
  min-height: 50px;
  justify-content: space-between;
  flex-wrap: wrap;
  padding: 0 10px;
  border-bottom: 1px solid var(--td-component-border);
}

.chart-editor__tabs button,
.chart-editor__copy {
  padding: 0 10px;
  border: 0;
  background: transparent;
  color: var(--td-text-color-secondary);
  font: inherit;
  cursor: pointer;
}

.chart-editor__tabs button + button {
  border-left: 1px solid var(--td-component-border);
}

.chart-editor__tabs button[aria-selected="true"] {
  color: var(--td-text-color-primary);
  font-weight: 500;
}

.chart-editor__copy {
  display: inline-grid;
  min-height: 30px;
  place-items: center;
  margin-right: 8px;
  border-radius: 3px;
  font-size: 16px;
}

.chart-editor__copy:hover {
  background: var(--td-bg-color-container-hover);
}

.chart-editor__panel {
  display: flex;
  min-height: 0;
  flex: 1;
  flex-direction: column;
}

.chart-editor__panel textarea {
  box-sizing: border-box;
  width: 100%;
  min-height: 0;
  flex: 1;
  padding: 12px 16px;
  border: 0;
  background: var(--td-bg-color-container);
  color: var(--td-text-color-primary);
  font-family: ui-monospace, monospace;
  resize: none;
}

.chart-editor__panel p {
  margin: 0;
  padding: 8px 16px;
  color: var(--td-error-color);
}

@media (max-width: 880px) {
  .chart-editor__workspace {
    grid-template-columns: minmax(0, 1fr);
    height: auto;
  }

  .chart-editor__panel textarea {
    min-height: 300px;
  }
}
</style>

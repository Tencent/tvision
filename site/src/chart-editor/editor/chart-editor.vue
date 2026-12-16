<template>
  <main class="chart-editor">
    <tvision-header class="chart-editor__header" framework="site" :disabledTheme.prop="false" />

    <p v-if="loading && !demo && !options" role="status">正在加载配置…</p>
    <p v-if="loadError && !demo && !options" role="alert">{{ loadError }}</p>
    <RouterLink v-if="!loading && !demo && !options" :to="{ name: 'chart-demo-index' }">浏览示例</RouterLink>

    <div v-if="demo || options" class="chart-editor__workspace">
      <section class="chart-editor__preview" aria-label="图表预览">
        <div v-if="original && options" class="chart-editor__preview-actions">
          <t-button size="small" variant="text" @click="togglePreview">
            {{ previewMode === 'original' ? '查看配置预览' : '返回原始示例' }}
          </t-button>
        </div>
        <div v-if="original && showOriginal" v-show="previewMode === 'original'" class="chart-editor__original">
          <DemoViewport>
            <component :is="original" :framework="framework" :theme="theme" />
          </DemoViewport>
        </div>
        <EditorPreview
          v-if="options"
          v-show="previewMode === 'config'"
          :framework="framework"
          :chart-type="chartType"
          :options="options"
          :draw="draw"
          :theme="theme"
        />
      </section>

      <div class="chart-editor__config">
        <div class="chart-editor__toolbar">
          <div ref="tabs" class="chart-editor__tabs" role="tablist" aria-label="编辑器视图">
            <button
              id="editor-config-tab"
              type="button"
              role="tab"
              :aria-selected="tab === 'config'"
              :tabindex="tab === 'config' ? 0 : -1"
              aria-controls="chart-editor-panel"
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
              aria-controls="chart-editor-panel"
              @click="tab = 'source'"
              @keydown.left.right.prevent="switchTab('config')"
            >
              完整代码
            </button>
          </div>
          <div class="chart-editor__actions">
            <select v-if="tab === 'config' && configs.length > 1" v-model.number="activeCase" aria-label="配置场景">
              <option v-for="(config, index) in configs" :key="index" :value="index">{{ config.title }}</option>
            </select>
            <t-tooltip :content="copyLabel" placement="top">
              <button
                type="button"
                class="chart-editor__copy"
                :aria-label="copyLabel"
                :disabled="tab === 'source' ? !source : !activeConfig"
                @click="copyActiveTab"
              >
                <FileCopyIcon aria-hidden="true" />
              </button>
            </t-tooltip>
            <t-button
              class="chart-editor__run"
              size="small"
              :disabled="!activeConfig || running"
              :loading="running"
              :title="tab === 'source' ? '运行「编辑配置」中的配置' : undefined"
              @click="applyOptions"
            >
              立即运行
            </t-button>
          </div>
        </div>

        <section
          id="chart-editor-panel"
          class="chart-editor__panel"
          role="tabpanel"
          :aria-labelledby="tab === 'config' ? 'editor-config-tab' : 'editor-source-tab'"
        >
          <p v-if="loading && tab === 'config'" role="status">正在加载配置…</p>
          <p v-if="loadError" role="alert">{{ loadError }}</p>
          <CodeEditor
            v-if="activeConfig || tab === 'source'"
            v-model="draft"
            :source="source"
            :tab="tab"
            :dark="siteTheme === 'dark'"
            @update:source="source = $event"
          />
          <p v-if="editError" role="alert">{{ editError }}</p>
        </section>
      </div>
    </div>
  </main>
</template>

<script setup>
/* global defineProps */
import { computed, defineAsyncComponent, inject, nextTick, ref, shallowRef, watch } from 'vue'
import { FileCopyIcon } from 'tdesign-icons-vue-next'
import { useRoute, useRouter } from 'vue-router'
import { MessagePlugin } from 'tdesign-vue-next'
import { normalizeFramework } from '../framework'
import DemoViewport from '../components/demo-viewport.vue'
import { getDemo, chartTypeForCategory } from '../catalog'
import { describeOptions, editorSnapshotLocation, unpackEditorText } from '../snapshot'
import { formatEditorDraft, parseEditorDraft, parseEditorOptions } from './state'

const props = defineProps({
  category: { type: String, required: true },
  slug: { type: String, required: true }
})

const CodeEditor = defineAsyncComponent(() => import('./editor-code.vue'))
const EditorPreview = defineAsyncComponent(() => import('./editor-preview.vue'))

const route = useRoute()
const router = useRouter()
const siteTheme = inject('siteTheme')
const framework = computed(() => normalizeFramework(route.query.framework))
const sharedPayload = computed(() => new URLSearchParams(route.hash.slice(1)))
const sharedOptions = computed(() => route.query.options ?? sharedPayload.value.get('options'))
const sharedSource = computed(() => route.query.demoCode ?? sharedPayload.value.get('demoCode'))
const theme = computed(() => siteTheme.value === 'dark' ? 'tvision.dark' : 'tvision')
const demo = computed(() => getDemo(props.category, props.slug))
const original = computed(() => demo.value?.preview())
const chartType = computed(() => demo.value?.chartType || chartTypeForCategory(props.category))

const loading = ref(true)
const running = ref(false)
let pendingRun
const loadError = ref('')
const editError = ref('')
const source = ref('')
const options = shallowRef()
const draw = shallowRef(null)
const previewMode = ref('original')
const showOriginal = ref(false)
const configs = ref([])
const activeCase = ref(0)
const activeConfig = computed(() => configs.value[activeCase.value])
const draft = computed({
  get: () => activeConfig.value?.draft || '',
  set (value) {
    if (activeConfig.value) activeConfig.value.draft = value
  }
})

const tab = ref('config')
const copyLabel = computed(() => tab.value === 'config' ? '复制配置' : '复制完整代码')
const tabs = ref()

function replayDemo (entry, options, signal) {
  return entry ? entry.replay(options, signal) : { options, draw: null }
}

watch([() => props.category, () => props.slug, framework, sharedOptions, sharedSource], async ([, , selected, packedOptions, packedSource], _, onCleanup) => {
  const request = new AbortController()
  const { signal } = request
  onCleanup(() => {
    request.abort()
    pendingRun?.abort()
  })

  pendingRun = undefined
  running.value = false
  loading.value = true
  loadError.value = ''
  editError.value = ''
  options.value = null
  draw.value = null
  source.value = ''
  configs.value = []
  activeCase.value = 0
  tab.value = 'config'
  showOriginal.value = false
  previewMode.value = 'config'

  const entry = demo.value
  try {
    if (!packedOptions || !packedSource) {
      if (!entry) throw new Error('找不到该示例或链接缺少示例数据。')
      const location = await editorSnapshotLocation(router, entry, selected, { options: packedOptions, demoCode: packedSource }, signal)
      if (!signal.aborted) await router.replace(location)
      return
    }

    const [defaults, text, code] = await Promise.all([
      entry?.loadCases() || [],
      unpackEditorText(packedOptions),
      unpackEditorText(packedSource)
    ])
    if (signal.aborted) return

    const descriptions = defaults.map(({ title, options }) => ({ title, ...describeOptions(options) }))
    const [originalConfig, ...otherConfigs] = descriptions
    const functions = originalConfig?.functions ?? new Map()
    const snapshot = { title: originalConfig?.title || '', text, functions }
    const parsed = parseEditorOptions(text, functions)
    const replay = await replayDemo(entry, parsed, signal)
    if (signal.aborted) return
    if (!replay) throw new Error('无法加载示例数据。')

    options.value = replay.options
    draw.value = replay.draw
    configs.value = [snapshot, ...otherConfigs].map(({ title, text, functions }) => ({
      title,
      draft: formatEditorDraft(text, functions),
      functions
    }))
    source.value = code
  } catch (error) {
    if (signal.aborted) return
    loadError.value = '无法打开图表配置。' + (error.message || '')
    showOriginal.value = !!entry
    previewMode.value = 'original'
  } finally {
    if (!signal.aborted) loading.value = false
  }
}, { immediate: true })

function togglePreview () {
  if (previewMode.value === 'original') {
    previewMode.value = 'config'
  } else {
    showOriginal.value = true
    previewMode.value = 'original'
  }
}

watch(previewMode, () => {
  window.dispatchEvent(new Event('resize'))
}, { flush: 'post' })

async function switchTab (value) {
  tab.value = value
  await nextTick()
  tabs.value?.querySelector('[aria-selected="true"]')?.focus()
}

async function applyOptions () {
  const run = new AbortController()
  pendingRun = run
  running.value = true
  editError.value = ''
  try {
    const parsed = parseEditorDraft(draft.value, activeConfig.value.functions)
    const replay = await replayDemo(demo.value, parsed, run.signal)
    if (run.signal.aborted) return
    if (!replay) throw new Error('无法加载示例数据。')
    options.value = replay.options
    draw.value = replay.draw
    previewMode.value = 'config'
  } catch (error) {
    if (!run.signal.aborted) editError.value = error instanceof SyntaxError ? '配置语法有误。' : error.message
  } finally {
    if (pendingRun === run) {
      pendingRun = undefined
      running.value = false
    }
  }
}

async function copyActiveTab () {
  const isConfig = tab.value === 'config'
  const text = isConfig ? draft.value.replace(/^\s*options\s*=\s*/, '') : source.value
  try {
    await navigator.clipboard.writeText(text)
    MessagePlugin.success(isConfig ? '配置已复制' : '完整代码已复制')
  } catch {
    MessagePlugin.error('复制失败，请重试')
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

.chart-editor__preview {
  display: flex;
  min-height: 0;
  min-width: 0;
  flex-direction: column;
  overflow: auto;
}

.chart-editor__preview-actions {
  display: flex;
  justify-content: flex-end;
  padding: 8px;
}

.chart-editor__original {
  padding: 12px;
}

.chart-editor__preview > :deep(.editor-chart) {
  flex: 1;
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
  box-sizing: border-box;
  min-height: 50px;
  justify-content: space-between;
  flex-wrap: wrap;
  padding: 0 10px 0 0;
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
  width: 32px;
  min-height: 32px;
  place-items: center;
  margin-right: clamp(8px, 2.25vw, 32px);
  border-radius: 3px;
  font-size: 16px;
}

.chart-editor__copy:disabled {
  opacity: 0.45;
  cursor: default;
}

.chart-editor__copy:enabled:hover {
  background: var(--td-bg-color-container-hover);
}

.chart-editor__panel {
  display: flex;
  min-height: 0;
  flex: 1;
  flex-direction: column;
}

.chart-editor__run {
  min-width: 73px;
  height: 30px;
  font-weight: 600;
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

  .chart-editor__panel {
    min-height: 320px;
  }
}
</style>

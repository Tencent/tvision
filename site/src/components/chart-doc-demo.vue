<template>
  <DemoViewport class="chart-doc-demo">
    <div ref="previewContainer" class="chart-doc-demo__preview" data-preview-framework="vue">
      <DeferRender root-margin="600px 0px" @show="loadPreview">
        <component :is="preview" v-if="preview" :theme="chartTheme" @vue:mounted="scheduleNativeSource" />
        <template #loading><span></span></template>
      </DeferRender>
      <Loading
        v-if="loadingPreview"
        class="chart-doc-demo__preview-loading"
        size="small"
        role="status"
        aria-label="正在加载图表"
      />
    </div>

    <div class="chart-doc-demo__actions" role="group" aria-label="示例操作">
      <t-tooltip content="在新窗口打开" placement="top">
        <DemoEditorLink
          class="chart-doc-demo__action"
          aria-label="在新窗口打开"
          :demo="demo"
          :framework="framework"
          new-window
        >
          <JumpIcon aria-hidden="true" />
        </DemoEditorLink>
      </t-tooltip>
      <t-tooltip content="在 StackBlitz 中打开" placement="top">
        <DemoStackblitzLink
          class="chart-doc-demo__action"
          aria-label="在 StackBlitz 中打开"
          :demo="demo"
          :framework="framework"
        >
          <LogoStackblitzIcon aria-hidden="true" />
        </DemoStackblitzLink>
      </t-tooltip>
      <t-tooltip content="在 CodeSandbox 中打开" placement="top">
        <DemoCodesandboxLink
          class="chart-doc-demo__action"
          aria-label="在 CodeSandbox 中打开"
          :demo="demo"
          :framework="framework"
        >
          <LogoCodesandboxIcon aria-hidden="true" />
        </DemoCodesandboxLink>
      </t-tooltip>
      <t-tooltip content="复制代码" placement="top">
        <button type="button" class="chart-doc-demo__action" aria-label="复制代码" @click="copyCode">
          <CopyIcon aria-hidden="true" />
        </button>
      </t-tooltip>
      <t-tooltip :content="codeLabel" placement="top">
        <button
          type="button"
          class="chart-doc-demo__action"
          :aria-label="codeLabel"
          :aria-expanded="showCode"
          :aria-controls="codeId"
          @click="showCode = !showCode"
        >
          <CodeIcon aria-hidden="true" />
        </button>
      </t-tooltip>
    </div>

    <div v-show="showCode" :id="codeId" class="chart-doc-demo__code">
      <div class="chart-doc-demo__tabs" role="tablist" aria-label="示例代码框架">
        <button
          v-for="(tab, index) in frameworks"
          :id="codeId + '-tab-' + tab.value"
          :key="tab.value"
          type="button"
          role="tab"
          :tabindex="framework === tab.value ? 0 : -1"
          :aria-selected="framework === tab.value"
          :aria-controls="codeId + '-panel-' + tab.value"
          :aria-busy="!sourceError && requestedFramework === tab.value && requestedFramework !== framework"
          @click="requestedFramework = tab.value"
          @keydown="navigateTabs($event, index)"
        >
          {{ tab.label }}
        </button>
      </div>
      <div
        v-for="tab in frameworks"
        v-show="tab.value === framework"
        :id="codeId + '-panel-' + tab.value"
        :key="tab.value"
        role="tabpanel"
        tabindex="0"
        :aria-labelledby="codeId + '-tab-' + tab.value"
      >
        <template v-if="showCode && tab.value === framework">
          <p v-if="sourceError" role="alert">代码加载失败，请收起后重试。</p>
          <p v-else-if="source === null" role="status">正在加载代码…</p>
          <pre v-else :class="'language-' + tab.language"><code :class="'language-' + tab.language" v-html="highlightedCode" /></pre>
        </template>
      </div>
    </div>
  </DemoViewport>
</template>

<script setup>
/* global defineProps */
import { computed, inject, onBeforeUnmount, ref, shallowRef, useId, watch } from 'vue'
import { useRoute } from 'vue-router'
import { CodeIcon, CopyIcon, JumpIcon, LogoCodesandboxIcon, LogoStackblitzIcon } from 'tdesign-icons-vue-next'
import { Loading, MessagePlugin } from 'tdesign-vue-next'
import Prism from 'prismjs'
import 'prismjs/components/prism-jsx'
import DemoCodesandboxLink from './demo-codesandbox-link.vue'
import DemoEditorLink from './demo-editor-link.vue'
import DemoStackblitzLink from './demo-stackblitz-link.vue'
import DeferRender from './defer-render.vue'
import DemoViewport from './demo-viewport.vue'

const props = defineProps({
  demo: { type: Object, required: true },
  anchor: { type: String, default: '' }
})

const frameworks = [
  { value: 'native', label: '原生', language: 'javascript' },
  { value: 'vue', label: 'Vue 3', language: 'markup' },
  { value: 'react', label: 'React', language: 'jsx' }
]

const siteTheme = inject('siteTheme')
const route = useRoute()
const codeId = useId()
const preview = shallowRef(null)
const previewContainer = ref(null)
const loadingPreview = ref(false)
const framework = ref('native')
const requestedFramework = ref(framework.value)
const showCode = ref(false)
const source = ref(null)
const sourceError = ref(false)
let cancelSourcePrefetch
let unmounted = false

const codeLabel = computed(() => showCode.value ? '收起代码' : '查看代码')
const chartTheme = computed(() => siteTheme.value === 'dark' ? 'tvision.dark' : 'tvision')
const prioritizePreview = computed(() =>
  props.anchor !== '' && route.hash === '#' + props.anchor && route.query.tab !== 'design'
)
const highlightedCode = computed(() => {
  const { language } = frameworks.find(tab => tab.value === framework.value)
  return Prism.highlight(source.value || '', Prism.languages[language], language)
})

async function loadPreview () {
  if (preview.value || loadingPreview.value) return

  loadingPreview.value = true
  try {
    preview.value = (await props.demo.entries.vue())?.default
  } catch {
    // Keep import failures scoped to the individual demo.
  } finally {
    loadingPreview.value = false
  }
}

watch(prioritizePreview, prioritized => {
  if (prioritized) loadPreview()
}, { immediate: true })

function scheduleNativeSource () {
  const container = previewContainer.value
  if (container.querySelector('canvas')) {
    queueNativeSourceAfterPaint()
    return
  }

  // Some demos mount their chart only after loading data.
  const observer = new MutationObserver(() => {
    if (!container.querySelector('canvas')) return
    observer.disconnect()
    queueNativeSourceAfterPaint()
  })
  observer.observe(container, { childList: true, subtree: true })
  cancelSourcePrefetch = () => observer.disconnect()
}

function queueNativeSourceAfterPaint () {
  // Allow the chart to draw and paint before requesting source text.
  const frame = requestAnimationFrame(() => {
    const nextFrame = requestAnimationFrame(() => {
      if (window.requestIdleCallback) {
        const idle = window.requestIdleCallback(prefetchNativeSource, { timeout: 1200 })
        cancelSourcePrefetch = () => window.cancelIdleCallback(idle)
      } else {
        prefetchNativeSource()
      }
    })
    cancelSourcePrefetch = () => cancelAnimationFrame(nextFrame)
  })
  cancelSourcePrefetch = () => cancelAnimationFrame(frame)
}

async function prefetchNativeSource () {
  cancelSourcePrefetch = undefined
  if (source.value !== null || requestedFramework.value !== 'native') return

  try {
    const code = await props.demo.loadSource('native')
    if (!unmounted && source.value === null && requestedFramework.value === 'native') {
      source.value = code
      sourceError.value = false
    }
  } catch {
    // Opening the code panel can request the source again.
  }
}

onBeforeUnmount(() => {
  unmounted = true
  cancelSourcePrefetch?.()
})

function navigateTabs (event, index) {
  const last = frameworks.length - 1
  const nextIndex = {
    ArrowLeft: index === 0 ? last : index - 1,
    ArrowRight: index === last ? 0 : index + 1,
    Home: 0,
    End: last
  }[event.key]

  if (nextIndex === undefined) return
  event.preventDefault()
  requestedFramework.value = frameworks[nextIndex].value
  event.currentTarget.parentElement.children[nextIndex].focus()
}

watch([showCode, requestedFramework], async ([expanded, selected], _, onCleanup) => {
  if (!expanded || (source.value !== null && selected === framework.value)) return

  let current = true
  onCleanup(() => { current = false })
  sourceError.value = false
  try {
    const code = await props.demo.loadSource(selected)
    if (!current) return

    framework.value = selected
    source.value = code
  } catch {
    if (!current) return
    if (source.value === null) {
      sourceError.value = true
    } else {
      requestedFramework.value = framework.value
      MessagePlugin.error('代码加载失败，请重试')
    }
  }
})

async function copyCode () {
  const selected = framework.value
  try {
    const code = props.demo.loadSource(selected)
    if (navigator.clipboard?.write && typeof ClipboardItem !== 'undefined') {
      const text = code.then(value => new Blob([value], { type: 'text/plain' }))
      await navigator.clipboard.write([new ClipboardItem({ 'text/plain': text })])
    } else {
      await navigator.clipboard.writeText(await code)
    }
    MessagePlugin.success('代码已复制')
  } catch {
    MessagePlugin.error('复制失败，请重试')
  }
}
</script>

<style scoped>
.chart-doc-demo {
  overflow: hidden;
  border: 1px solid var(--td-component-border);
  border-radius: var(--td-radius-medium);
  background: var(--td-bg-color-container);
}

.chart-doc-demo__preview {
  box-sizing: border-box;
  display: grid;
  min-height: calc(350px + 32px);
  padding: 16px;
}

.chart-doc-demo__preview > * {
  grid-area: 1 / 1;
}

.chart-doc-demo__preview-loading {
  place-self: center;
  pointer-events: none;
}

.chart-doc-demo__actions {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  padding: 8px;
}

.chart-doc-demo__action {
  display: inline-grid;
  width: 36px;
  height: 36px;
  place-items: center;
  padding: 0;
  border: 0;
  border-radius: var(--td-radius-medium);
  background: transparent;
  color: var(--td-text-color-secondary);
  font-size: 20px;
  text-decoration: none;
  cursor: pointer;
}

.chart-doc-demo__action:is(:hover, :focus-visible, [aria-expanded="true"]) {
  background: var(--td-bg-color-container-hover);
  color: var(--td-text-color-primary);
}

.chart-doc-demo__action:focus-visible,
.chart-doc-demo__tabs button:focus-visible,
.chart-doc-demo__code [role="tabpanel"]:focus-visible {
  outline: 2px solid var(--td-brand-color);
  outline-offset: -2px;
}

.chart-doc-demo__code {
  border-top: 1px solid var(--td-component-border);
}

.chart-doc-demo__tabs {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 10rem));
  justify-content: center;
  padding: 0 8px;
  border-bottom: 1px solid var(--td-component-border);
}

.chart-doc-demo__tabs button {
  min-height: 44px;
  padding: 8px 4px 6px;
  border: 0;
  border-bottom: 2px solid transparent;
  background: transparent;
  color: var(--td-text-color-secondary);
  font: inherit;
  white-space: nowrap;
  cursor: pointer;
}

.chart-doc-demo__tabs button:hover {
  color: var(--td-text-color-primary);
}

.chart-doc-demo__tabs button[aria-selected="true"] {
  border-bottom-color: var(--td-brand-color);
  color: var(--td-brand-color);
}

.chart-doc-demo__code [role="tabpanel"] {
  background: var(--td-bg-color-secondarycontainer);
}

.chart-doc-demo__code :is(pre, p) {
  margin: 0;
  padding: clamp(12px, 3vw, 28px);
  background: transparent;
}

.chart-doc-demo__code pre {
  max-height: 35rem;
  border: 0;
  border-radius: 0;
  overflow: auto;
}
</style>

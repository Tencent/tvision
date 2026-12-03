<template>
  <div class="chart-doc-demo">
    <DeferRender
      :auto="true"
      class="chart-doc-demo__preview"
      :class="{ 'chart-doc-demo__preview--dark': darkPreview }"
      data-preview-framework="vue"
    >
      <slot :theme="chartTheme" />
    </DeferRender>

    <div class="chart-doc-demo__actions" role="group" aria-label="示例操作">
      <t-tooltip :content="themeLabel" placement="top">
        <button
          type="button"
          class="chart-doc-demo__action"
          aria-label="深色预览"
          :aria-pressed="darkPreview"
          @click="darkPreview = !darkPreview"
        >
          <SunnyIcon v-if="darkPreview" aria-hidden="true" />
          <MoonIcon v-else aria-hidden="true" />
        </button>
      </t-tooltip>
      <t-tooltip content="在新窗口打开" placement="top">
        <a
          class="chart-doc-demo__action"
          aria-label="在新窗口打开"
          :href="standaloneUrl"
          target="_blank"
          rel="noopener noreferrer"
        >
          <JumpIcon aria-hidden="true" />
        </a>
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
          @click="framework = tab.value"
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
  </div>
</template>

<script setup>
/* global defineProps */
import { computed, inject, ref, useId, watch } from 'vue'
import { CodeIcon, CopyIcon, JumpIcon, MoonIcon, SunnyIcon } from 'tdesign-icons-vue-next'
import { MessagePlugin } from 'tdesign-vue-next'
import { useRouter } from 'vue-router'
import Prism from 'prismjs'
import 'prismjs/components/prism-jsx'
import DeferRender from './defer-render.vue'
import { inlineDemoOptions } from '@/utils/demo-source'

const props = defineProps({
  category: { type: String, required: true },
  slug: { type: String, required: true },
  sources: { type: Object, required: true }
})

const frameworks = [
  { value: 'vue', label: 'Vue 3', language: 'markup' },
  { value: 'native', label: '原生 JS', language: 'javascript' },
  { value: 'react', label: 'React', language: 'jsx' }
]

const router = useRouter()
const themeData = inject('themeData', { light: 'tvision', dark: 'tvision.dark' })
const codeId = useId()
const framework = ref('vue')
const darkPreview = ref(false)
const showCode = ref(false)
const source = ref(null)
const sourceError = ref(false)
const sources = new Map()

const themeLabel = computed(() => darkPreview.value ? '切换浅色预览' : '切换深色预览')
const codeLabel = computed(() => showCode.value ? '收起代码' : '查看代码')
const chartTheme = computed(() => themeData[darkPreview.value ? 'dark' : 'light'])
const standaloneUrl = computed(() => router.resolve({
  name: 'chart-demo',
  params: { category: props.category, slug: props.slug },
  query: { framework: framework.value }
}).href)
const highlightedCode = computed(() => {
  const { language } = frameworks.find(tab => tab.value === framework.value)
  return Prism.highlight(source.value || '', Prism.languages[language], language)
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
  framework.value = frameworks[nextIndex].value
  event.currentTarget.parentElement.children[nextIndex].focus()
}

function getCode (framework) {
  if (!sources.has(framework)) {
    const load = Promise.all([props.sources[framework](), props.sources.options()])
      .then(([entry, options]) => inlineDemoOptions(entry.default, options.default))
      .catch(error => {
        sources.delete(framework)
        throw error
      })
    sources.set(framework, load)
  }
  return sources.get(framework)
}

watch([showCode, framework], async ([expanded, selected], _, onCleanup) => {
  if (!expanded) return

  let current = true
  onCleanup(() => { current = false })
  source.value = null
  sourceError.value = false
  try {
    const code = await getCode(selected)
    if (current) source.value = code
  } catch {
    if (current) sourceError.value = true
  }
})

async function copyCode () {
  const selected = framework.value
  try {
    const code = getCode(selected)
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
  min-height: 350px;
  padding: 16px;
}

.chart-doc-demo__preview--dark {
  background: #242424;
}

.chart-doc-demo__actions {
  display: flex;
  justify-content: flex-end;
  flex-wrap: wrap;
  gap: 8px;
  padding: 8px 12px;
  border-top: 1px solid var(--td-component-border);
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

.chart-doc-demo__action:is(:hover, :focus-visible, [aria-expanded="true"], [aria-pressed="true"]) {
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

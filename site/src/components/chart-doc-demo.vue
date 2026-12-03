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

    <div class="chart-doc-demo__actions">
      <t-button size="small" variant="text" :aria-pressed="darkPreview" @click="darkPreview = !darkPreview">
        深色预览
      </t-button>
      <t-button
        size="small"
        variant="text"
        :href="standaloneUrl"
        target="_blank"
        rel="noopener noreferrer"
      >
        在新窗口打开
      </t-button>
      <t-button size="small" variant="text" @click="copyCode">复制代码</t-button>
      <t-button
        size="small"
        variant="text"
        :aria-expanded="showCode"
        :aria-controls="codeId"
        @click="showCode = !showCode"
      >
        {{ showCode ? '收起代码' : '查看代码' }}
      </t-button>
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
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 4px;
  padding: 8px;
  border-top: 1px solid var(--td-component-border);
}

.chart-doc-demo__code {
  border-top: 1px solid var(--td-component-border);
}

.chart-doc-demo__tabs {
  display: flex;
  flex-wrap: wrap;
  padding: 0 12px;
  border-bottom: 1px solid var(--td-component-border);
}

.chart-doc-demo__tabs button {
  padding: 10px 14px;
  border: 0;
  border-bottom: 2px solid transparent;
  background: transparent;
  color: var(--td-text-color-secondary);
  font: inherit;
  cursor: pointer;
}

.chart-doc-demo__tabs button[aria-selected="true"] {
  border-color: var(--td-brand-color);
  color: var(--td-brand-color);
}

.chart-doc-demo__tabs button:focus-visible {
  outline-offset: -3px;
}

.chart-doc-demo__code :is(pre, p) {
  margin: 0;
  padding: 16px;
}

.chart-doc-demo__code pre {
  overflow: auto;
}
</style>

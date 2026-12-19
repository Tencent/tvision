<template>
  <div ref="host" class="chart-editor__monaco" />
</template>

<script setup lang="ts">
/* global defineEmits, defineProps */
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { editor, type IDisposable } from 'monaco-editor'
import EditorWorker from 'monaco-editor/esm/vs/editor/editor.worker?worker'
import TypeScriptWorker from 'monaco-editor/esm/vs/language/typescript/ts.worker?worker'

const props = defineProps<{
  modelValue: string
  source: string
  tab: 'config' | 'source'
  dark: boolean
}>()
const emit = defineEmits<{
  'update:modelValue': [value: string]
  'update:source': [value: string]
}>()

const host = ref<HTMLElement>()
let codeEditor: editor.IStandaloneCodeEditor
let configModel: editor.ITextModel
let sourceModel: editor.ITextModel
const subscriptions: IDisposable[] = []

window.MonacoEnvironment = {
  getWorker (_, label) {
    return label === 'javascript' || label === 'typescript' ? new TypeScriptWorker() : new EditorWorker()
  }
}

function modelForTab () {
  return props.tab === 'config' ? configModel : sourceModel
}

function updateText (model: editor.ITextModel, value: string) {
  if (model && model.getValue() !== value) model.setValue(value)
}

onMounted(() => {
  configModel = editor.createModel(props.modelValue, 'javascript')
  sourceModel = editor.createModel(props.source, 'javascript')
  codeEditor = editor.create(host.value!, {
    model: modelForTab(),
    ariaLabel: props.tab === 'config' ? '编辑配置' : '完整代码',
    automaticLayout: true,
    theme: props.dark ? 'vs-dark' : 'vs'
  })
  subscriptions.push(
    configModel.onDidChangeContent(() => emit('update:modelValue', configModel.getValue())),
    sourceModel.onDidChangeContent(() => emit('update:source', sourceModel.getValue()))
  )
})

watch(() => props.modelValue, value => updateText(configModel, value))
watch(() => props.source, value => updateText(sourceModel, value))
watch(() => props.tab, tab => {
  codeEditor?.setModel(modelForTab())
  codeEditor?.updateOptions({ ariaLabel: tab === 'config' ? '编辑配置' : '完整代码' })
})
watch(() => props.dark, dark => editor.setTheme(dark ? 'vs-dark' : 'vs'))

onBeforeUnmount(() => {
  subscriptions.forEach(subscription => subscription.dispose())
  codeEditor?.dispose()
  configModel?.dispose()
  sourceModel?.dispose()
})
</script>

<style scoped>
.chart-editor__monaco {
  min-width: 0;
  min-height: 0;
  flex: 1;
}
</style>

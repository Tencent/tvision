<template>
  <button type="button" :aria-disabled="pending" :aria-busy="pending" @click="openCodesandbox">
    <slot />
  </button>
</template>

<script setup>
/* global defineProps */
import { onBeforeUnmount, ref } from 'vue'
import { MessagePlugin } from 'tdesign-vue-next'
import { loadCodesandboxProject, submitCodesandboxProject } from '@/utils/codesandbox'

const props = defineProps({
  demo: { type: Object, required: true },
  framework: { type: String, required: true }
})

const pending = ref(false)
let request

onBeforeUnmount(() => request?.abort())

async function openCodesandbox () {
  if (pending.value) return

  const popup = window.open('about:blank', '_blank')
  if (!popup) {
    MessagePlugin.warning('请允许弹出窗口后重试。')
    return
  }
  popup.opener = null

  request = new AbortController()
  pending.value = true
  try {
    const project = await loadCodesandboxProject(props.demo, props.framework, {
      hostname: window.location.hostname,
      signal: request.signal
    })
    if (request.signal.aborted || popup.closed) {
      popup.close()
      return
    }
    const url = await submitCodesandboxProject(project, { signal: request.signal })
    if (request.signal.aborted || popup.closed) {
      popup.close()
      return
    }
    popup.location.replace(url)
  } catch {
    popup.close()
    if (!request.signal.aborted) MessagePlugin.error('CodeSandbox 链接生成失败，请重试。')
  } finally {
    request = undefined
    pending.value = false
  }
}
</script>

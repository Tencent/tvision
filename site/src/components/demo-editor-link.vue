<template>
  <button type="button" :aria-disabled="pending" :aria-busy="pending" @click="openEditor">
    <slot />
  </button>
</template>

<script setup>
/* global defineProps */
import { onBeforeUnmount, ref } from 'vue'
import { useRouter } from 'vue-router'
import { MessagePlugin } from 'tdesign-vue-next'
import { editorSnapshotLocation } from '@/utils/editor-link'

const props = defineProps({
  demo: { type: Object, required: true },
  framework: { type: String, required: true },
  newWindow: Boolean
})

const router = useRouter()
const pending = ref(false)
let request

onBeforeUnmount(() => request?.abort())

async function openEditor () {
  if (pending.value) return

  const popup = props.newWindow ? window.open('about:blank', '_blank') : null
  if (props.newWindow && !popup) {
    MessagePlugin.warning('请允许弹出窗口后重试。')
    return
  }
  if (popup) popup.opener = null

  request = new AbortController()
  pending.value = true
  try {
    const location = await editorSnapshotLocation(router, props.demo, props.framework, undefined, request.signal)
    if (request.signal.aborted) {
      popup?.close()
      return
    }
    if (popup) popup.location.replace(router.resolve(location).href)
    else await router.push(location)
  } catch {
    popup?.close()
    if (!request.signal.aborted) MessagePlugin.error('示例链接生成失败，请重试。')
  } finally {
    request = undefined
    pending.value = false
  }
}
</script>

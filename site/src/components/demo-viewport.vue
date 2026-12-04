<template>
  <div class="demo-viewport">
    <div class="demo-viewport__stage" :style="{ maxWidth: width ? width + 'px' : undefined }">
      <slot />
    </div>
    <div class="demo-viewport__toolbar">
      <label class="demo-viewport__size">
        预览尺寸
        <select v-model.number="width">
          <option :value="0">自适应</option>
          <option :value="1024">桌面 · 1024 px</option>
          <option :value="768">平板 · 768 px</option>
          <option :value="375">手机 · 375 px</option>
        </select>
      </label>
      <slot name="actions" />
    </div>
  </div>
</template>

<script setup>
import { ref, watch } from 'vue'

const width = ref(0)

// TVision Charts measures its container when it receives a resize event.
watch(width, () => window.dispatchEvent(new Event('resize')), { flush: 'post' })
</script>

<style scoped>
.demo-viewport__stage {
  min-width: 0;
  margin-inline: auto;
}

.demo-viewport__toolbar {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  padding: 8px 12px;
  border-top: 1px solid var(--td-component-border);
}

.demo-viewport__size {
  display: inline-flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  margin-inline-end: auto;
  color: var(--td-text-color-secondary);
  font-size: 14px;
}

.demo-viewport__size select {
  max-width: 100%;
  min-height: 32px;
  padding: 2px 6px;
  border: 1px solid var(--td-component-border);
  border-radius: var(--td-radius-medium);
  background: var(--td-bg-color-container);
  color: var(--td-text-color-primary);
  font: inherit;
}
</style>

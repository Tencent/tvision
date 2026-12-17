<template>
  <div class="demo-viewport" :class="{ 'demo-viewport--folded': folded }">
    <div class="demo-viewport__header">
      <button
        type="button"
        class="demo-viewport__toggle"
        :aria-label="toggleLabel"
        :title="toggleLabel"
        :aria-pressed="folded"
        @click="folded = !folded"
      >
        <ExpandHorizontalIcon v-if="folded" aria-hidden="true" />
        <ShrinkHorizontalIcon v-else aria-hidden="true" />
      </button>
    </div>
    <slot />
  </div>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { ExpandHorizontalIcon, ShrinkHorizontalIcon } from 'tdesign-icons-vue-next'

const folded = ref(false)
const toggleLabel = computed(() => folded.value ? '恢复全宽' : '切换窄屏')

watch(folded, (_, __, onCleanup) => {
  // Match the old fold interaction: remeasure the canvas after the width transition.
  const resizeTimer = window.setTimeout(() => window.dispatchEvent(new Event('resize')), 250)
  onCleanup(() => window.clearTimeout(resizeTimer))
})
</script>

<style scoped>
.demo-viewport {
  box-sizing: border-box;
  width: 100%;
  max-width: 100%;
  margin-inline: auto;
  transition: max-width 200ms ease;
}

.demo-viewport--folded {
  max-width: 400px;
}

.demo-viewport__header {
  position: relative;
  height: 40px;
}

.demo-viewport__toggle {
  position: absolute;
  top: 16px;
  left: 16px;
  display: grid;
  width: 30px;
  height: 22px;
  place-items: center;
  padding: 0;
  border: 1px solid var(--border-color-demo-toggle, var(--td-component-border));
  border-radius: 3px;
  background: var(--bg-color-demo-fold, var(--td-bg-color-secondarycontainer));
  color: var(--td-text-color-primary);
  font-size: 16px;
  cursor: pointer;
}

.demo-viewport__toggle:hover {
  background: var(--bg-color-demo-fold-hover, var(--td-bg-color-container-hover));
}

.demo-viewport__toggle:focus-visible {
  outline: 2px solid var(--td-brand-color);
  outline-offset: 2px;
}

@media (max-width: 500px) {
  .demo-viewport__toggle {
    display: none;
  }
}

@media (prefers-reduced-motion: reduce) {
  .demo-viewport {
    transition: none;
  }
}
</style>

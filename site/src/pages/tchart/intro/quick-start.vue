<template>
  <td-doc-content>
    <td-doc-header
      slot="doc-header"
      platform="web"
      :docInfo.prop="quickStartDocInfo"
      :spline="quickStartDocInfo.spline"
    />

    <div class="quick-start__tabs" role="tablist" aria-label="快速开始框架">
      <RouterLink
        v-for="({ value, label }, index) in quickStartFrameworks"
        :key="value"
        :to="guideLink(value)"
        custom
        v-slot="{ href, navigate }"
      >
        <a
          :id="'quick-start-tab-' + value"
          :href="href"
          role="tab"
          :aria-selected="framework === value"
          :tabindex="framework === value ? 0 : -1"
          aria-controls="quick-start-guide"
          @click="navigate"
          @keydown="navigateTabs($event, index)"
        >{{ label }}</a>
      </RouterLink>
    </div>

    <section id="quick-start-guide" role="tabpanel" :aria-labelledby="'quick-start-tab-' + framework" tabindex="0">
      <component :is="guides[framework].component" />
    </section>

    <tvision-footer slot="doc-footer" />
  </td-doc-content>
</template>

<script setup>
/* global defineEmits, defineProps */
import { onMounted } from 'vue'
import { useRoute } from 'vue-router'
import NativeGuide, { anchors as nativeAnchors } from '@tvision/tchart/quick-start/native.md'
import VueGuide, { anchors as vueAnchors } from '@tvision/tchart/quick-start/vue3.md'
import ReactGuide, { anchors as reactAnchors } from '@tvision/tchart/quick-start/react.md'
import { quickStartDocInfo, quickStartFrameworks } from '@/routes/tchart/quick-start'

defineProps({
  framework: { type: String, required: true }
})
const emit = defineEmits(['loaded'])
const route = useRoute()

const guides = {
  native: { component: NativeGuide, anchors: nativeAnchors },
  vue3: { component: VueGuide, anchors: vueAnchors },
  react: { component: ReactGuide, anchors: reactAnchors }
}

function guideLink (value) {
  return {
    name: 'quick-start-' + value,
    query: route.query,
    hash: guides[value].anchors.includes(route.hash.slice(1)) ? route.hash : ''
  }
}

function navigateTabs (event, index) {
  const count = quickStartFrameworks.length
  const next = {
    ArrowLeft: (index + count - 1) % count,
    ArrowRight: (index + 1) % count,
    Home: 0,
    End: count - 1,
    ' ': index
  }[event.key]
  if (next === undefined || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return

  event.preventDefault()
  const target = event.currentTarget.parentElement.children[next]
  target.focus()
  target.click()
}

onMounted(() => emit('loaded', () => {}))
</script>

<style scoped>
.quick-start__tabs {
  display: flex;
  gap: 24px;
  margin-bottom: 24px;
  border-bottom: 1px solid var(--td-component-border);
}

.quick-start__tabs a {
  display: flex;
  align-items: center;
  min-height: 44px;
  padding: 0 12px;
  border-bottom: 2px solid transparent;
  color: var(--td-text-color-secondary);
  text-decoration: none;
  white-space: nowrap;
}

.quick-start__tabs a:hover,
.quick-start__tabs a[aria-selected="true"] {
  color: var(--td-brand-color);
}

.quick-start__tabs a[aria-selected="true"] {
  border-bottom-color: var(--td-brand-color);
  font-weight: 600;
}

.quick-start__tabs a:focus-visible,
[role="tabpanel"]:focus-visible {
  outline: 2px solid var(--td-brand-color);
  outline-offset: -2px;
}

@media (max-width: 480px) {
  .quick-start__tabs {
    gap: 8px;
  }
}
</style>

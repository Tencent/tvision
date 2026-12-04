<template>
  <div>
    <nav class="quick-start-frameworks" aria-label="快速开始框架">
      <RouterLink
        v-for="{ value, label } in frameworks"
        :key="value"
        :to="{ name: 'quick-start-' + value, hash: $route.hash }"
        custom
        v-slot="{ href, navigate }"
      >
        <a :href="href" :aria-current="framework === value ? 'page' : undefined" @click="navigate">{{ label }}</a>
      </RouterLink>
    </nav>
    <component :is="currentGuide" @loaded="contentLoaded" />
  </div>
</template>

<script>
import nativeQuickStart from '@tvision/tchart/quick-start/native.md'
import reactQuickStart from '@tvision/tchart/quick-start/react.md'
import vueQuickStart from '@tvision/tchart/quick-start/vue3.md'
import pageLoadMixin from '../../mixins/page-load.js'
import { quickStartFrameworks } from '@/routes/tchart/quick-start'

export default {
  mixins: [pageLoadMixin],

  props: {
    framework: { type: String, required: true }
  },

  computed: {
    frameworks () {
      return quickStartFrameworks
    },
    currentGuide () {
      return {
        native: nativeQuickStart,
        vue3: vueQuickStart,
        react: reactQuickStart
      }[this.framework]
    }
  },

  mounted () {
    this.$emit('loaded', () => {})
  }
}
</script>

<style scoped>
.quick-start-frameworks {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  padding: 16px 24px 0;
}

.quick-start-frameworks a {
  padding: 6px 12px;
  border-radius: var(--td-radius-medium);
  color: var(--td-text-color-primary);
}

.quick-start-frameworks a[aria-current="page"] {
  background: var(--td-brand-color-light);
  color: var(--td-brand-color);
}
</style>

<template>
  <div>
    <nav class="quick-start-frameworks" aria-label="快速开始框架">
      <RouterLink
        v-for="{ value, label } in frameworks"
        :key="value"
        :to="{ query: { ...$route.query, framework: value === 'native' ? undefined : value }, hash: $route.hash }"
        custom
        v-slot="{ href, navigate }"
      >
        <a :href="href" :aria-current="framework === value ? 'page' : undefined" @click="navigate">{{ label }}</a>
      </RouterLink>
    </nav>
    <component :is="framework + 'QuickStart'" @loaded="contentLoaded" />
  </div>
</template>

<script>
import nativeQuickStart from '@tvision/tchart/quick-start.md'
import reactQuickStart from '@tvision/tchart/quick-start.react.md'
import vueQuickStart from '@tvision/tchart/quick-start.vue3.md'
import pageLoadMixin from '../../mixins/page-load.js'
import { normalizeFramework } from '@/utils/chart-framework'

const frameworks = [
  { value: 'native', label: '原生 JS' },
  { value: 'vue', label: 'Vue 3' },
  { value: 'react', label: 'React' }
]

export default {
  mixins: [pageLoadMixin],

  components: {
    // eslint-disable-next-line vue/no-unused-components
    nativeQuickStart,
    // eslint-disable-next-line vue/no-unused-components
    reactQuickStart,
    // eslint-disable-next-line vue/no-unused-components
    vueQuickStart
  },

  computed: {
    frameworks () {
      return frameworks
    },
    framework () {
      return normalizeFramework(this.$route.query.framework)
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

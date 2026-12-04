<template>
  <main class="standalone-chart-demo">
    <DemoViewport v-if="demo">
      <component :is="demo" :theme="chartTheme" />
    </DemoViewport>
    <template v-else-if="categoryDemos && !slug">
      <h1>{{ category }} 示例</h1>
      <ul>
        <li v-for="name in categoryDemos.keys()" :key="name">
          <RouterLink :to="{ name: 'chart-demo', params: { category, slug: name }, query: { framework } }">
            {{ name }}
          </RouterLink>
        </li>
      </ul>
    </template>
    <template v-else>
      <h1>找不到该示例</h1>
      <RouterLink v-if="categoryDemos" :to="{ name: 'chart-demo', params: { category, slug: '' }, query: { framework } }">
        查看 {{ category }} 示例
      </RouterLink>
    </template>
  </main>
</template>

<script setup>
/* global defineProps */
import { computed, inject, watch } from 'vue'
import { useRoute } from 'vue-router'
import categories from '@/demos/registry'
import DemoViewport from '@/components/demo-viewport.vue'
import { normalizeFramework } from '@/utils/chart-framework'

const props = defineProps({
  category: { type: String, required: true },
  slug: { type: String, default: '' }
})

const route = useRoute()
const siteTheme = inject('siteTheme')
const chartTheme = computed(() => siteTheme.value === 'dark' ? 'tvision.dark' : 'tvision')
const categoryDemos = computed(() => categories.get(props.category))
const demo = computed(() => categoryDemos.value?.get(props.slug))
const framework = computed(() => route.query.framework ? normalizeFramework(route.query.framework) : undefined)

watch(() => route.fullPath, () => {
  const title = demo.value
    ? props.slug
    : categoryDemos.value && !props.slug ? props.category + ' 示例' : '找不到该示例'
  document.title = title + ' - TVision'
}, { immediate: true, flush: 'post' })
</script>

<style scoped>
.standalone-chart-demo {
  box-sizing: border-box;
  width: 100%;
  padding: 24px;
}

.standalone-chart-demo li + li {
  margin-top: 8px;
}
</style>

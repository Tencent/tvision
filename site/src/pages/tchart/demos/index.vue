<template>
  <main class="demo-index">
    <RouterLink v-if="category" :to="{ name: 'chart-demo-index', params: { category: '' }, query }">
      所有示例分类
    </RouterLink>
    <h1>{{ heading }}</h1>
    <ul v-if="!category" class="demo-index__list">
      <li v-for="[name, demos] in demoCategories" :key="name">
        <RouterLink :to="{ name: 'chart-demo-index', params: { category: name }, query }">
          {{ name }}（{{ demos.size }}）
        </RouterLink>
      </li>
    </ul>
    <ul v-else-if="categoryDemos" class="demo-index__list">
      <li v-for="demo in categoryDemos.values()" :key="demo.slug">
        <DemoEditorLink class="demo-index__editor" :demo="demo" :framework="framework">
          {{ demo.slug }}
        </DemoEditorLink>
      </li>
    </ul>
  </main>
</template>

<script setup>
/* global defineProps */
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import DemoEditorLink from '@/components/demo-editor-link.vue'
import { demoCategories, toDemoSlug } from '@/demos/registry'
import { normalizeFramework } from '@/utils/chart-framework'

const props = defineProps({
  category: { type: String, default: '' }
})
const route = useRoute()
const categoryDemos = computed(() => demoCategories.get(toDemoSlug(props.category)))
const heading = computed(() => {
  if (!props.category) return '图表示例'
  return categoryDemos.value ? props.category + ' 示例' : '找不到该分类'
})
const framework = computed(() => normalizeFramework(route.query.framework))
const query = computed(() => ({ framework: route.query.framework ? framework.value : undefined }))
</script>

<style scoped>
.demo-index {
  max-width: 960px;
  margin-inline: auto;
  padding: 24px;
}

.demo-index__list {
  columns: 18rem;
  padding-left: 24px;
  line-height: 1.9;
}
.demo-index__editor {
  padding: 0;
  border: 0;
  color: var(--td-brand-color);
  background: transparent;
  font: inherit;
  text-decoration: underline;
  cursor: pointer;
}

.demo-index__editor[aria-busy="true"] {
  cursor: progress;
}
</style>

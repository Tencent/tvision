<template>
  <main class="legacy-demos">
    <h1>历史示例</h1>
    <label>
      按名称或分类筛选
      <input v-model.trim="query" type="search">
    </label>
    <section v-for="group in groups" :key="group.name">
      <h2>{{ group.name }}（{{ group.entries.length }}）</h2>
      <ul>
        <li v-for="entry in group.entries" :key="entry.href">
          <a :href="entry.href">{{ entry.file }}</a>
        </li>
      </ul>
    </section>
    <p v-if="!groups.length">没有匹配的示例。</p>
  </main>
</template>

<script setup>
import { computed, ref } from 'vue'
import { html, snippets, component } from 'virtual:legacy-demos'

const query = ref('')
const entries = [
  {
    name: '包入口',
    entries: [
      { file: 'React', href: '/legacy/react/index.html' },
      { file: 'React UMD', href: '/legacy/react/umd.html' },
      { file: 'Vue', href: '/legacy/vue/index.html' },
      { file: 'Vue UMD', href: '/legacy/vue/umd.html' },
      { file: '兼容组件合集', href: '/legacy/component/index.html' }
    ]
  },
  { name: '核心包 HTML', entries: html },
  { name: '兼容组件示例', entries: component },
  { name: '兼容组件 Markdown 片段', entries: snippets }
]

const groups = computed(() => entries.map(group => ({
  name: group.name,
  entries: group.entries.filter(entry => entry.file.toLowerCase().includes(query.value.toLowerCase()))
})).filter(group => group.entries.length))
</script>

<style scoped>
.legacy-demos {
  max-width: 960px;
  margin: 0 auto;
  padding: 32px 20px;
  line-height: 1.6;
}

.legacy-demos input {
  display: block;
  margin-top: 8px;
  padding: 6px 10px;
}

.legacy-demos ul {
  columns: 18rem;
  padding-left: 24px;
  overflow-wrap: anywhere;
}
</style>

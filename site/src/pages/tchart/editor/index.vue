<script setup>
/* global defineProps */
import ChartEditor from '@/chart-editor/editor/chart-editor.vue'

defineProps({
  category: { type: String, required: true },
  slug: { type: String, required: true }
})
</script>

<template>
  <ChartEditor :category="category" :slug="slug" />
</template>

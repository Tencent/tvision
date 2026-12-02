<template>
  <main class="standalone-chart-demo">
    <component :is="demo" theme="tvision" />
  </main>
</template>

<script setup>
defineProps({ demo: { type: Object, required: true } })
</script>

<style scoped>
.standalone-chart-demo {
  box-sizing: border-box;
  width: 100%;
  padding: 24px;
}
</style>

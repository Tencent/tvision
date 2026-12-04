<template>
  <td-doc-layout direction="column">
    <tvision-header framework="site" :disabledTheme.prop="false" :style="headerStyle" />
    <router-view />
  </td-doc-layout>
</template>

<script>
import { onBeforeUnmount, provide, ref } from 'vue'
import { watchHtmlMode } from './tvision-site-components/utils'
import { addMeta } from './utils/meta'
export default {
  setup () {
    const saved = localStorage.getItem('--tdesign-theme')
    const preferred = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
    const siteTheme = ref(saved === 'light' || saved === 'dark' ? saved : preferred)
    document.documentElement.setAttribute('theme-mode', siteTheme.value)
    const observer = watchHtmlMode(theme => {
      siteTheme.value = theme === 'dark' ? 'dark' : 'light'
    })
    provide('siteTheme', siteTheme)
    onBeforeUnmount(() => observer.disconnect())
  },

  computed: {
    headerStyle () {
      const { name } = this.$route
      const fixedHeaderList = ['home', 'source', 'trade', 'ai', 'result', 'tcolor']
      if (fixedHeaderList.includes(name)) {
        return {
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100%',
          zIndex: 1200,
          '--bg-color-secondarypage': 'var(--bg-color-navigation)',
          '--bg-color-secondarypage-hover': 'var(--bg-color-navigation-hover)',
          '--bg-color-secondarypage-select': 'var(--bg-color-navigation-select)'
        }
      }
      return { display: 'none' }
    }
  },

  watch: {
    $route: {
      immediate: true,
      handler (route) {
        if (route.meta) {
          document.title = route.meta.documentTitle || 'TVision'
          if (route.meta?.noIndex) {
            // debugger
            addMeta('robots', 'noindex')
          }
        }
      }
    }
  }
}
</script>

<template>
  <td-doc-layout direction="column">
    <tvision-header framework="site" :style="headerStyle" />
    <router-view />
  </td-doc-layout>
</template>

<script>
import { addMeta } from './utils/meta';
export default {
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

  mounted () {
    window.addEventListener('load', this.handleHashScroll)
  },

  beforeUnmount () {
    window.removeEventListener('load', this.handleHashScroll)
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
  },

  methods: {
    handleHashScroll () {
      const { $route } = this
      const hash = decodeURIComponent($route.hash)
      requestAnimationFrame(() => {
        const id = hash.slice(1)
        const anchorEl = document.getElementById(id)
        if (!anchorEl) return

        requestAnimationFrame(() => {
          window.scrollTo({ top: anchorEl.offsetTop - 88 })
        })
      })
    }
  }
}
</script>

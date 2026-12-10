<template>
  <td-doc-layout>
    <tvision-header slot="header" framework="site" :disabledTheme.prop="false" />
    <td-doc-aside ref="tdDocAside" />
    <router-view :style="contentStyle" @loaded="contentLoaded" />
  </td-doc-layout>
</template>

<script>
import siteConfig from '../../routes/site.config.mjs'
import pageLoadMixin from '../mixins/page-load.js'

const { docs: designDocs } = JSON.parse(JSON.stringify(siteConfig.design).replace(/component:.+/g, ''))

export default {
  mixins: [pageLoadMixin],

  mounted () {
    this.$refs.tdDocAside.routerList = designDocs
    this.$refs.tdDocAside.onchange = ({ detail }) => {
      if (this.$route.path === detail) return
      this.$router.push(detail)
      window.scrollTo(0, 0)
    }
  }
}
</script>

<template>
  <div>
    <component :is="currentFramework" @loaded="contentLoaded"></component>
  </div>
</template>

<script>
import nativeQuickStart from '@tvision/tchart/quick-start.md'
import reactQuickStart from '@tvision/tchart/quick-start.react.md'
import vueQuickStart from '@tvision/tchart/quick-start.vue3.md'
import pageLoadMixin from '../../mixins/page-load.js'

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
    currentFramework () {
      const framework = this.$route.query.framework ?? 'native'
      return ['native', 'vue', 'react'].includes(framework) ? `${framework}QuickStart` : null
    }
  },

  mounted () {
    this.$emit('loaded', () => {})
  }
}
</script>

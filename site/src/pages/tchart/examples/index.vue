<template>
  <td-doc-layout>
    <tvision-header slot="header" framework="site" :disabledTheme.prop="false" />
    <td-doc-aside ref="tdDocAside" title="桌面图表库" />
    <router-view :style="contentStyle" @loaded="contentLoaded" />
    <theme-generator v-if="showThemeGenerator" />
  </td-doc-layout>
</template>

<script>
import { TCHART_ROUTE_PREFIX } from '../../../routes/tchart'
import getExampleRoutes from '../../../routes/tchart/example'
import pageLoadMixin from '../../mixins/page-load.js'
import ThemeGenerator from '../../../components/theme-generator'

const { docs: tchartExamples } = JSON.parse(JSON.stringify(getExampleRoutes(TCHART_ROUTE_PREFIX)).replace(/component:.+/g, ''))

export default {
  mixins: [pageLoadMixin],

  provide () {
    return {
      changeTheme: this.changeTheme,
      themeData: this.themeData
    }
  },

  components: {
    ThemeGenerator
  },

  data () {
    return {
      themeData: {
        light: 'tvision',
        dark: 'tvision.dark',
        current: 'light'
      }
    }
  },

  computed: {
    asideList () {
      return tchartExamples
    },
    showThemeGenerator () {
      return this.$route.meta.chartExample
    }
  },

  mounted () {
    this.$refs.tdDocAside.routerList = this.asideList
    this.$refs.tdDocAside.onchange = ({ detail }) => {
      if (!detail || this.$route.path === detail) return

      // 处理外链
      const [, hostname] = detail.match(/https?:\/\/([\w.]*)\//) || []
      if (hostname && hostname !== window.location.hostname) {
        window.open(detail, '__blank')
        return
      }

      this.loaded = false
      this.$router.push({ path: detail })
      window.scrollTo(0, 0)
    }
  },
  methods: {
    changeTheme ({
      light,
      dark,
      current
    }) {
      if (light) this.themeData.light = light
      if (dark) this.themeData.dark = dark
      if (current) this.themeData.current = current
    }
  }
}
</script>

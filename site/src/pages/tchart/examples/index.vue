<template>
  <td-doc-layout>
    <tvision-header slot="header" framework="site" :disabledTheme.prop="false" />
    <td-doc-aside ref="tdDocAside" title="桌面图表库" :routerList.prop="asideList" />
    <router-view :style="contentStyle" @loaded="contentLoaded" />
    <theme-generator v-if="showThemeGenerator" />
  </td-doc-layout>
</template>

<script>
import { TCHART_ROUTE_PREFIX } from '../../../routes/tchart'
import getExampleRoutes from '../../../routes/tchart/example'
import { QUICK_START_PATH } from '@/routes/tchart/quick-start'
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
      if (!this.$route.meta.quickStart) return tchartExamples
      return tchartExamples.map(group => ({
        ...group,
        children: group.children.map(item =>
          item.path === QUICK_START_PATH ? { ...item, path: this.$route.path } : item
        )
      }))
    },
    showThemeGenerator () {
      return this.$route.meta.chartExample
    }
  },

  mounted () {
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

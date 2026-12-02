<template>
  <td-doc-layout>
    <tvision-header slot="header" framework="site" />
    <td-doc-aside ref="tdDocAside" title="桌面图表库">
      <div class="TDesign-doc-aside__extra-example" slot="extra">
        <t-radio-group size="medium" :value="currentFramework" @change="onFrameworkChange">
          <t-radio-button value="native">原生</t-radio-button>
          <t-radio-button value="vue">Vue</t-radio-button>
          <t-radio-button value="react">React</t-radio-button>
        </t-radio-group>
      </div>
    </td-doc-aside>
    <router-view :style="contentStyle" @loaded="contentLoaded" />
    <theme-generator v-if="showThemeGenerator" />
  </td-doc-layout>
</template>

<script>
import { TCHART_ROUTE_PREFIX } from '../../../routes/tchart'
import getExampleRoutes from '../../../routes/tchart/example'
import pageLoadMixin from '../../mixins/page-load.js'
import ThemeGenerator from '../../../components/theme-generator'
import { normalizeFramework } from '@/utils/chart-framework'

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
    currentFramework () {
      return normalizeFramework(this.$route.query.framework)
    },
    asideList () {
      return tchartExamples
    },
    showThemeGenerator () {
      return this.$route.meta.chartFramework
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
      this.$router.push({
        path: detail,
        query: {
          framework: this.currentFramework === 'native' ? undefined : this.currentFramework
        }
      })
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
    },
    onFrameworkChange (value, { e } = {}) {
      e?.stopPropagation()
      if (value === this.currentFramework) return
      this.$router.push({
        path: this.$route.path,
        query: {
          ...this.$route.query,
          framework: value === 'native' ? undefined : value
        },
        hash: this.$route.hash
      })
    }
  }
}
</script>

<style lang="less">
.TDesign-doc-aside__extra-example {
  margin-bottom: 16px;

  .t-radio-group {
    width: 100%;
    flex-wrap: nowrap;
    overflow: hidden;

    .t-radio-button {
      flex: 1;
      padding-left: 0;
      padding-right: 0;
      justify-content: center;
    }
  }
}
</style>

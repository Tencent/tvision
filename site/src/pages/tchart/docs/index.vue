<template>
  <td-doc-layout>
    <tvision-header slot="header" framework="site" :disabledTheme.prop="false" />
    <td-doc-aside ref="tdDocAside" title="桌面图表库">
      <div slot="extra">
        <div class="TDesign-doc-aside__block">
          <t-radio-group size="medium" :value="currentTab" :onChange="onTabChange">
            <t-radio-button value="option">配置项</t-radio-button>
            <t-radio-button value="api">API</t-radio-button>
          </t-radio-group>
        </div>
      </div>
    </td-doc-aside>
    <router-view :style="contentStyle" @loaded="contentLoaded" />
  </td-doc-layout>
</template>

<script>

import getDocsRoutes from '../../../routes/tchart/docs'
import { TCHART_ROUTE_PREFIX } from '../../../routes/tchart'
import pageLoadMixin from '../../mixins/page-load.js'
let {
  option: tchartOption,
  api: tchartApi
} = JSON.parse(JSON.stringify(getDocsRoutes(TCHART_ROUTE_PREFIX)).replace(/component:.+/g, ''))

tchartOption = tchartOption.filter(item => !item.redirect)
tchartApi = tchartApi.filter(item => !item.redirect)

const optionSelectData = tchartOption.map(v => ({ label: v.title, value: v.path }))
const apiSelectData = tchartApi.map(v => ({ label: v.title, value: v.path }))

export default {
  mixins: [pageLoadMixin],
  computed: {
    currentTab () {
      return this.$route.path.includes('/tchart/docs/api') ? 'api' : 'option'
    },
    asideList () {
      if (this.$route.path.includes('/tchart/docs/api')) return tchartApi
      return tchartOption
    },
    selectOptions () {
      return this.$route.path.includes('/tchart/docs/api')
        ? apiSelectData
        : optionSelectData
    }
  },
  watch: {
    asideList () {
      this.$refs.tdDocAside.routerList = this.asideList
    }
  },
  mounted () {
    this.$refs.tdDocAside.routerList = this.asideList
    this.$refs.tdDocAside.onchange = ({ detail }) => {
      if (!detail || this.$route.path === detail) return
      this.loaded = false
      this.$router.push(detail)
      window.scrollTo(0, 0)
    }
  },
  methods: {
    onTabChange (value, { e }) {
      e.stopPropagation()
      this.$router.push({
        path: `/tchart/docs/${value}`,
        query: {
          ...this.$route.query
        }
      })
    }
  }
}
</script>

<style lang="less">
.TDesign-doc-aside__block {
  margin-bottom: 16px;

  .t-radio-group {
    display: flex;
    width: 210px;
  }
  .t-radio-button {
    flex: 1;
    justify-content: center;
  }
}
</style>

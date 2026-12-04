<template>
  <td-doc-content>
    <td-doc-header slot="doc-header" ref="tdDocHeader"></td-doc-header>
    <div ref="article" name="DOC" class="doc-values tchart-overview">
      <nav class="tdesign-toc_container" style="position: absolute; top: 328px">
        <ol class="tdesign-toc_list">
          <li class="tdesign-toc_list_item" v-for="anchor in catalog" :key="anchor.id">
            <a class="tdesign-toc_list_item_a" :href="'#' + anchor.id">{{ anchor.title }} </a>
            <ol class="tdesign-toc_list" v-if="anchor.children.length">
              <li class="tdesign-toc_list_item" v-for="subAnchor in anchor.children" :key="subAnchor.id">
                <a class="tdesign-toc_list_item_a" :href="'#' + subAnchor.id">{{ subAnchor.title }} </a>
              </li>
            </ol>
          </li>
        </ol>
      </nav>
      <!-- eslint-disable-next-line vue/no-v-for-template-key -->
      <template v-for="item in configs" :key="item.category">
        <h2>
          {{ item.title }}
        </h2>
        <div class="overview-chart-count"><div>{{ item.demos.length }}</div></div>
        <div class="overview-container">
          <RouterLink
            v-for="demo in item.demos"
            :key="demo.slug"
            class="overview-container__demo"
            :to="{ path: '/tchart/' + demo.category, hash: '#demo-' + demo.category + '-' + demo.slug }"
          >
            <div class="overview-container__preview" aria-hidden="true">
              <DeferRender class="overview-container__chart" unmount-on-exit>
                <component :is="demo.component" :theme="chartTheme" />
              </DeferRender>
            </div>
            <div class="overview-container__title">{{ demo.title }}</div>
          </RouterLink>
        </div>
      </template>
    </div>
    <tvision-footer slot="doc-footer" />
  </td-doc-content>
</template>

<script>
import { defineAsyncComponent } from 'vue'
import { overviewEntries } from 'virtual:chart-demo-catalog'
import DeferRender from '../../../components/defer-render.vue'
import anchorMixin from '../../mixins/anchor'
import { getDemo } from '@/demos/registry'
import { TCHART_ROUTE_PREFIX } from '../../../routes/tchart'
import getExampleRoutes from '../../../routes/tchart/example'

const menu = getExampleRoutes(TCHART_ROUTE_PREFIX).docs[1].children
const configs = menu.flatMap(route => {
  const category = route.path.split('/').pop()
  const demos = overviewEntries[category]
  if (!demos?.length || route.meta.overview === false) return []

  return [{
    category,
    title: route.title,
    demos: demos.map(demo => ({
      ...demo,
      component: defineAsyncComponent(getDemo(demo.category, demo.slug).entries.vue)
    }))
  }]
})

export default {
  mixins: [anchorMixin],

  inject: ['siteTheme'],

  components: {
    DeferRender
  },

  computed: {
    configs () {
      return configs
    },
    chartTheme () {
      return this.siteTheme === 'dark' ? 'tvision.dark' : 'tvision'
    }
  },

  mounted () {
    this.pageInit()
  },

  methods: {
    pageInit () {
      const { meta } = this.$route
      this.$refs.tdDocHeader.docInfo = meta
      this.$refs.tdDocHeader.spline = meta.spline
    }
  }
}
</script>

<style lang="less">
.tchart-overview {
  h2 {
    display: inline-flex !important;
    align-items: center;
    font-size: 28px;
    font-weight: 700;
    line-height: 36px;
  }
}
.overview-chart-count {
    display: inline-flex;
    align-items: center;
    height: 35px;
    margin-left: 8px;
    position: relative;
    top: -4px;
    div {
      display: flex;
      align-items: center;
      padding: 0px 10px;
      background: var(--td-bg-color-secondarycontainer);
      border-radius: 3px;
      font-family: 'PingFang SC';
      font-style: normal;
      font-weight: 500;
      font-size: 16px;
      line-height: 16px;
      text-align: center;
      height: 23px;
      color: var(--td-text-color-secondary);
    }
  }

.overview-container {
  display: grid;
  gap: 16px;
  grid-template-columns: repeat(1,minmax(0,1fr));
  margin-bottom: 48px;
  &__demo {
    display: block;
    box-sizing: border-box;
    width: 100%;
    height: 100%;
    padding: 4px;
    border: 1px solid var(--td-component-border);
    border-radius: var(--td-radius-medium);
    background: var(--td-bg-color-secondarycontainer);
    text-decoration: none;
    &:hover {
      border-color: var(--td-brand-color);
    }
    &:focus-visible {
      outline: 2px solid var(--td-brand-color);
      outline-offset: 2px;
    }
  }

  &__preview {
    position: relative;
    width: 100%;
    aspect-ratio: 2 / 1;
    min-height: 170px;
    max-height: 240px;
    overflow: hidden;
    background: var(--td-bg-color-container);
    pointer-events: none;
  }

  &__chart {
    position: absolute;
    inset: 0;
    box-sizing: border-box;
    padding: 8px;
    > div,
    .tvision-demo__content {
      height: 100% !important;
    }
  }

  &__title {
    padding: 8px 10px;
    color: var(--td-text-color-primary);
    font-size: 14px;
    line-height: 22px;
  }
}

@media (min-width: 688px) {
  .overview-container {
    grid-template-columns: repeat(2,minmax(0,1fr));
  }
}
@media (min-width: 1440px) {
  .overview-container {
    grid-template-columns: repeat(3,minmax(0,1fr));
  }
}
@media (min-width: 1600px) {
  .overview-container {
    grid-template-columns: repeat(4,minmax(0,1fr));
  }
}
</style>

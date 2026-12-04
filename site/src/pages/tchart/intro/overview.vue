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
      <template v-for="item in configs">
        <!-- eslint-disable-next-line vue/require-v-for-key -->
        <h2>
          {{ item.title }}
        </h2>
        <!-- eslint-disable-next-line vue/require-v-for-key -->
        <div class="overview-chart-count"><div>{{ item.images.length }}</div></div>
        <!-- eslint-disable-next-line vue/require-v-for-key -->
        <div class="overview-container">
          <defer-render
            class="overview-item"
            v-for="(name, index) in item.images"
            :key="index"
          >
            <a class="overview-container__demo"
              :class="{ 'overview-container__demo--dark': usesDarkPreview(item, name) }"
              :href="`/tchart/${item.type}#${name}`"
            >
              <div class="overview-container__image">
                <img :src="previewUrl(item, name)" alt="" />
              </div>
              <div class="overview-container__title">{{ name }}</div>
            </a>
          </defer-render>
        </div>
      </template>
    </div>
    <tvision-footer slot="doc-footer" />
  </td-doc-content>
</template>

<script>
import DeferRender from '../../../components/defer-render.vue'
import anchorMixin from '../../mixins/anchor'
import config from '../examples/config.mjs'
import { TCHART_ROUTE_PREFIX } from '../../../routes/tchart'
import getExampleRoutes from '../../../routes/tchart/example'
// 根据菜单顺序，调整配置文件顺序
const menuList = getExampleRoutes(TCHART_ROUTE_PREFIX).docs[1].children.slice(1)
const targetList = []
menuList.forEach(e => {
  const categary = e.path.split('/').pop()
  const target = config.find(v => v.type === categary)
  if (categary && target) {
    targetList.push(target)
  }
})

export default {
  mixins: [anchorMixin],

  inject: ['siteTheme'],

  components: {
    DeferRender
  },

  data () {
    return {
      configs: targetList
    }
  },

  mounted () {
    this.pageInit()
  },

  methods: {
    usesDarkPreview (item, name) {
      return this.siteTheme === 'dark' && item.darkImages?.includes(name)
    },
    previewUrl (item, name) {
      const suffix = this.usesDarkPreview(item, name) ? '.dark' : ''
      return `/examples/${item.type}/images/${name}${suffix}.png`
    },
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
      background: #DCDCDC;
      border-radius: 3px;
      font-family: 'PingFang SC';
      font-style: normal;
      font-weight: 500;
      font-size: 16px;
      line-height: 16px;
      text-align: center;
      height: 23px;
      color: rgba(0, 0, 0, 0.6);
    }
  }

.overview-container {
  display: grid;
  gap: 16px;
  grid-template-columns: repeat(1,minmax(0,1fr));
  margin-bottom: 48px;
  &__demo {
    display: block;
    width: 100%;
    height: 100%;
    padding: 4px;
    background: #F3F3F3;
    border-radius: 3px;
    text-decoration: none;
    .overview-container__image {
      transition: all .2s;
      background: #fff;
      img {
        object-fit: contain;
        margin: 0 auto !important;
        display: block;
      }
      &:hover {
        transform: scale(1.04);
      }
    }
    &.overview-container__demo--dark {
      background: var(--td-bg-color-secondarycontainer);
      .overview-container__image {
        background: var(--td-bg-color-container);
      }
      .overview-container__title {
        color: var(--td-text-color-primary);
      }
    }
    .overview-container__title {
      font-weight: 400;
      font-size: 14px;
      line-height: 22px;
      color: rgba(0, 0, 0, 0.9);
      opacity: 0.77;
      padding-left: 10px;
      padding-top: 8px;
    }
  }
}

.overview-item {
  min-height: 200px;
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
  .overview-item {
    min-height: 175px;
  }
}
</style>

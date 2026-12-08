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
          <a
            v-for="name in item.images"
            :key="name"
            class="overview-item overview-container__demo"
            :href="`/tchart/${item.type}#${name}`"
          >
            <Card hover-shadow>
              <template #cover>
                <defer-render class="overview-container__image">
                  <img :src="`/examples/${item.type}/images/${name}.png`" alt="" />
                </defer-render>
              </template>
              {{ name }}
            </Card>
          </a>
        </div>
      </template>
    </div>
    <tvision-footer slot="doc-footer" />
  </td-doc-content>
</template>

<script>
import { Card } from 'tdesign-vue-next'
import DeferRender from '../../../components/defer-render.vue'
import anchorMixin from '../../mixins/anchor'
import config from '../examples/config.mjs'
import { TCHART_ROUTE_PREFIX } from '../../../routes/tchart'
import getExampleRoutes from '../../../routes/tchart/example'
// 根据菜单顺序，调整配置文件顺序
const menuList = getExampleRoutes(TCHART_ROUTE_PREFIX).docs
  .flatMap(group => group.children)
  .filter(route => route.meta?.chartExample)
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

  components: {
    Card,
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
    color: inherit;
    text-decoration: none;

    &:focus-visible {
      outline: 2px solid var(--td-brand-color);
      outline-offset: 2px;
    }
  }

  &__image {
    aspect-ratio: 624 / 324;
    overflow: hidden;

    img {
      display: block;
      width: 100%;
      height: 100%;
      object-fit: contain;
      margin: 0;
    }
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

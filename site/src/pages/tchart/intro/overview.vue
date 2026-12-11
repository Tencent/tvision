<template>
  <td-doc-content>
    <td-doc-header slot="doc-header" ref="tdDocHeader"></td-doc-header>
    <div name="DOC" class="doc-values tchart-overview">
      <nav class="tdesign-toc_container" style="position: absolute; top: 328px">
        <ol class="tdesign-toc_list">
          <li class="tdesign-toc_list_item" v-for="item in configs" :key="item.anchorId">
            <a class="tdesign-toc_list_item_a" :href="'#' + item.anchorId">{{ item.title }}</a>
          </li>
        </ol>
      </nav>
      <template v-for="item in configs" :key="item.anchorId">
        <h2 :id="item.anchorId">
          <a class="overview-heading-link" :href="'#' + item.anchorId">
            {{ item.title }}
            <span class="overview-chart-count">{{ item.images.length }}</span>
            <span class="header-anchor" aria-hidden="true"></span>
          </a>
        </h2>
        <div class="overview-container">
          <a
            v-for="name in item.images"
            :key="name"
            class="overview-item overview-container__demo"
            :href="`/tchart/${item.type}#${name}`"
          >
            <Card hover-shadow>
              <template #cover>
                <div class="overview-container__image">
                  <defer-render>
                    <img :src="imageUrl(item.type, name)" alt="" />
                  </defer-render>
                </div>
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
import config from '../examples/config.mjs'
import screenshots from '../../../generated/example-screenshots.json'
import imageUrls from '../../../generated/example-image-urls.json'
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
    // Keep the fragment addresses previously generated from the headings' DOM positions.
    targetList.push({ ...target, anchorId: `header-${3 + targetList.length * 5}` })
  }
})

export default {
  inject: ['siteTheme'],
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
    imageUrl (category, name) {
      const image = screenshots.find(group => group.type === category)?.images.find(image => image.title === name)
      const object = image?.[this.siteTheme === 'dark' ? 'dark' : 'light']
      const base = (import.meta.env.VITE_EXAMPLE_IMAGE_BASE || (import.meta.env.DEV ? '/example-screenshots' : '')).replace(/\/+$/, '')
      return imageUrls[object]?.url || imageUrls[object] ||
        (object && base ? `${base}/${object}` : `/examples/${category}/images/${name}.png`)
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
    scroll-margin-top: 88px;
  }

  .overview-heading-link {
    display: inline-flex;
    align-items: center;
    color: inherit;
    text-decoration: none;

    .header-anchor {
      opacity: 0;
    }

    &:hover .header-anchor,
    &:focus-visible .header-anchor {
      opacity: 1;
    }
  }
}

@media (hover: none) {
  .tchart-overview .overview-heading-link .header-anchor {
    opacity: 1;
  }
}
.overview-chart-count {
  margin-inline-start: 8px;
  padding-inline: 10px;
  border-radius: 3px;
  background: #DCDCDC;
  color: rgba(0, 0, 0, 0.6);
  font-size: 16px;
  font-weight: 500;
  line-height: 23px;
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

    .t-card__body {
      padding-block: 8px 20px;
    }
  }

  &__image {
    box-sizing: border-box;
    aspect-ratio: 19 / 10;
    padding: 12px 16px 6px;
    overflow: hidden;

    img {
      display: block;
      width: 100%;
      height: 100%;
      object-fit: contain;
      object-position: center bottom;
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

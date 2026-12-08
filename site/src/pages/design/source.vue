<template>
  <div class="tdesign-document tdesign-source-page">
    <div class="tdesign-source-header">
      <div class="content">
        <h1>设计资源</h1>
        <div class="description">
          <p>这里提供 TVision 相关的设计资源和设计工具的下载，更多设计资源正在整理和完善中。</p>
          <p>
            你可以将反馈建议发送至 tvision@tencent.com 或提交
            <a href="https://github.com/Tencent/tvision/issues" target="_blank" rel="noopener noreferrer">意见反馈</a>
          </p>
        </div>

        <td-doc-tabs ref="tabs" :tab="tab"></td-doc-tabs>
      </div>
    </div>

    <div class="tdesign-source-content">
      <template v-if="tab === 'web'">
        <div class="tdesign-source-content-box">
          <h2 class="tdesign-source-content__title">资源预览</h2>
        </div>
        <div class="tdesign-source-content__gallery-wrap">
          <FigmaGallery
            :manifest-url="chartGalleryManifestUrl"
            default-page="Styles 全局样式"
            :figma-url="figmaWebUrl"
          />
        </div>
      </template>

      <div class="tdesign-source-content-box">
        <ul class="tdesign-source-content__list">
          <li
            class="tdesign-source-content__list-item"
            v-for="item in sourceList"
            :key="item.title"
            @click="handleSourceClick(item)"
          >
            <div class="tdesign-source-content__list-item-inner">
              <div :class="['mask', [item.icon]]"></div>
              <span class="source-tag">最新</span>
              <img :src="iconMap[item.icon]" class="source-icon" width="32" />
              <h3 class="source-title">{{ item.title }}</h3>
              <div class="source-detail">
                <span class="source-detail-description">{{ item.description }}</span>
                <t-icon class="source-detail-action" name="jump" size="16px" />
              </div>
            </div>
          </li>
        </ul>
      </div>

    </div>
    <tvision-footer />
  </div>
</template>

<script>
import figmaIcon from './assets/source/figma-logo.svg'
import jssjIcon from './assets/source/jssj-logo.svg'

import FigmaGallery from '@/components/figma-gallery.vue'
import { CDN_BASE, figmaWebUrl, webSourceList } from '@/consts'

export default {
  components: { FigmaGallery },
  data () {
    return {
      chartGalleryManifestUrl: `${CDN_BASE}/design-source/figma/charts/manifest.json`,
      figmaWebUrl,
      webSourceList,
      iconMap: {
        figma: figmaIcon,
        jssj: jssjIcon
      }
    }
  },
  computed: {
    sourceList () {
      const map = {
        web: this.webSourceList
      }

      return map[this.tab]
    },
    tab () {
      return this.$route.query.tab || 'web'
    }
  },

  mounted () {
    this.$refs.tabs.tabs = [
      { tab: 'web', name: '桌面图表库' }
    ]
    this.$refs.tabs.onchange = ({ detail: currentTab }) => {
      this.$router.push(`${location.pathname}?tab=${currentTab}`)
    }
  },

  methods: {
    handleSourceClick (item) {
      if (!item.actionUrl) return

      if (window._horizon) {
        window._horizon.send('资源下载', 'click', item.eventLabel, item.actionUrl)
      }
      window.open(item.actionUrl, '_blank')
    }
  }
}
</script>

<style lang="less" scoped>
.tdesign-document {
  background: none;
}

.tdesign-source-page {
  --source-page-padding: 48px;

  @media screen and (max-width: 959px) {
    --source-page-padding: 24px;
  }

  .tdesign-source-header {
    box-shadow: var(--header-box-shadow);

    .content {
      position: relative;

      td-doc-tabs {
        position: absolute;
        left: var(--source-page-padding);
      }
    }
  }

  .tdesign-source-content {
    background: none;
    overflow: hidden;

    &-box {
      padding: 0 var(--source-page-padding);
      max-width: 1440px;
      margin: 0 auto;
      box-sizing: border-box;
    }

    &__title {
      margin-top: 72px;
      color: var(--text-primary);
    }

    &__gallery-wrap {
      margin: 24px auto 48px;
      max-width: 1344px;
      box-sizing: border-box;
    }

    &__list {
      --item-width: calc((100% - 24px * 3) / 4);
      display: flex;
      flex-wrap: wrap;
      gap: 24px;
      list-style: none;
      padding: 0;
      margin: 0;

      @media screen and (max-width: 1200px) {
        --item-width: calc((100% - 24px * 2) / 3);
      }

      @media screen and (max-width: 959px) {
        --item-width: calc((100% - 24px) / 2);
      }

      @media screen and (max-width: 639px) {
        --item-width: 100%;
      }

      &-item {
        width: var(--item-width);
        position: relative;
        cursor: pointer;
        overflow: hidden;
        box-sizing: border-box;
        padding: 1px;
        border-radius: 10px;

        &::after {
          content: '';
          width: 100%;
          height: 100%;
          position: absolute;
          top: 0;
          left: 0;
          background: conic-gradient(from 187.79deg at 50% 50%, #4ceb1b 0deg, #0062ff 180deg, #4ceb1b 360deg);
          z-index: -1;
          visibility: hidden;
          opacity: 0;
          transition: all .2s linear;
        }

        &-inner {
          display: flex;
          gap: 8px;
          border-radius: 9px;
          flex-direction: column;
          justify-content: flex-end;
          padding: 48px 16px 16px;
          min-height: 128px;
          height: 100%;
          box-sizing: border-box;
          background: var(--td-bg-color-resource);
        }

        &:hover {
          &::after {
            opacity: 1;
            visibility: visible;
          }

          .source-detail-action {
            opacity: 1;
            visibility: visible;
          }
        }

        .mask {
          position: absolute;
          width: 400px;
          height: 400px;
          left: 0;
          top: 0;
          border-radius: 100%;
          filter: blur(50px);
          pointer-events: none;
          z-index: 10;

          &.figma {
            background: radial-gradient(50% 50% at 50% 50%, rgba(242, 78, 30, 0.1) 0%, rgba(242, 78, 30, 0) 100%);
            animation: maskRun1 20s linear infinite;
          }

          &.jssj {
            background: radial-gradient(50% 50% at 50% 50%, rgba(253, 173, 0, 0.1) 0%, rgba(253, 173, 0, 0) 100%);
            animation: maskRun3 20s linear infinite;
          }
        }

        .source-tag {
          position: absolute;
          left: 1px;
          top: 1px;
          border-top-left-radius: 9px;
          border-bottom-right-radius: 9px;
          padding: 6px 16px;
          color: var(--success-main);
          background: var(--success-main-light);
        }
      }

      .source-icon {
        position: absolute;
        top: 16px;
        right: 16px;
      }

      .source-title {
        color: var(--text-primary);
        font-size: 20px;
      }

      .source-detail {
        display: flex;
        gap: 16px;
        color: var(--text-placeholder);

        &-description {
          padding-right: 24px;
        }

        &-action {
          position: absolute;
          right: 20px;
          bottom: 24px;
          visibility: hidden;
          opacity: 0;
          transition: all 0.2s linear;
        }
      }
    }
  }

}
</style>

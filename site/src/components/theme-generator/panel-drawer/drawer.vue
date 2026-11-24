<!-- eslint-disable vue/multi-word-component-names -->
<!-- eslint-disable vue/no-mutating-props -->
<template>
  <t-drawer
    v-model:visible="visible"
    :header="false"
    :closeBtn="false"
    :preventScrollThrough="false"
    :footer="false"
    size="360px"
    :style="drawerStyle"
    >
    <color-content
      @brand-color-change="handleBrandColorChange"
      :top="top"
    />
    <div class="theme_toolbar" :style="{
      bottom: top
    }">
      <!-- <t-button
        class="theme_reset"
        variant="text"
        @click="handleResetTheme"
      >
        <rollback-icon :style="{ marginRight: '8px', marginTop: '-2px' }" />恢复默认
      </t-button> -->
      <t-button
        class="theme_download"
        size="large"
        @click="handleDownloadTheme"
      >
        <cloud-download-icon
          size="20"
          :style="{ marginRight: '8px' }"
        />导出主题配置</t-button>
    </div>
  </t-drawer>
</template>

<script>
import {
  Drawer as TDrawer,
  Button as TButton
} from 'tdesign-vue-next'
import {
  CloudDownloadIcon
  // RollbackIcon
} from 'tdesign-icons-vue-next'
import ColorContent from '../color-panel/components/index.vue' // 色彩配置
import {
  initVariables,
  handleDownload,
  generateTvNewTheme
} from '../common/utils'
import { DEFAULT_THEME } from '../color-panel/utils/theme'

export default {
  components: {
    TDrawer,
    TButton,
    CloudDownloadIcon,
    // RollbackIcon,
    ColorContent
  },
  props: {
    propsTop: String,
    drawerVisible: {
      type: [String, Number, Boolean]
    }
  },
  data () {
    return {
      top: null,
      visible: false
    }
  },
  computed: {
    drawerStyle () {
      return {
        top: `${this.top}px`
      }
    }
  },
  watch: {
    drawerVisible (v) {
      if ((typeof v === 'string' && v === 'false') || v === false) {
        this.visible = false
        return
      }
      this.visible = true
    },
    visible (v) {
      this.$emit('panel-drawer-visible', v)
    }
  },
  methods: {
    calcHeaderShow () {
      const headerHeight = getComputedStyle(
        document.documentElement
      ).getPropertyValue('--header-height')

      this.top = Math.max(parseInt(headerHeight) - window.scrollY, 0)
    },
    handleBrandColorChange (...args) {
      this.$emit('brand-color-change', ...args)
    },
    handleResetTheme () {
      generateTvNewTheme(DEFAULT_THEME[0])
    },
    handleDownloadTheme () {
      handleDownload()
    }
  },
  mounted () {
    initVariables() // 插入 td 主题生成器variables
    if (this.propsTop) {
      this.top = parseInt(this.propsTop, 10)
    } else {
      const headerHeight = getComputedStyle(
        document.documentElement
      ).getPropertyValue('--header-height')

      if (headerHeight) this.top = parseInt(headerHeight) - window.scrollY
    }

    window.addEventListener('scroll', this.calcHeaderShow)
  },
  beforeUnmount () {
    window.removeEventListener('scroll', this.calcHeaderShow)
    this.$emit('panel-drawer-visible', false)
  }
}
</script>

<style lang="less" scoped>
@import "../../../../../node_modules/tdesign-vue-next/dist/tdesign.css";
:deep(.t-drawer__mask) {
  background: none;
}
:deep(.t-drawer__body) {
  padding: 0;
  background: var(--bg-color-theme-transparent);
  backdrop-filter: blur(10px);
  overflow: hidden;
  height: 100%;
}

:deep(.t-popup__content) {
  font-size: 14px;
  box-shadow: var(--shadow-2), var(--shadow-inset-top),
    var(--shadow-inset-right), var(--shadow-inset-bottom),
    var(--shadow-inset-left);
}

:deep(.t-popup__content:not(.t-tooltip)) {
  background: var(--bg-color-container);
}

:deep(.t-popup[data-popper-placement="bottom-end"] .t-popup__arrow) {
  left: calc(100% - 16px * 2);
}

:deep(.t-popup[data-popper-placement="bottom-start"] .t-popup__arrow) {
  left: 20px;
}

:deep(.t-popup__content:not(.t-tooltip) .t-popup__arrow:before) {
  background: var(--bg-color-container);
}

:deep(.t-select__list) {
  padding: 0;
}

:deep(.t-button--variant-text:hover) {
  background: var(--bg-color-container-hover);
}

:deep(.t-input) {
  padding-left: 4px !important;
}

.theme_toolbar {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  // flex: 1;
  border-top: 1px solid #E7E7E7;
  background-color: #fff;
  height: 128px; // TODO: 这里是和colorpanel 的 96 一致，待优化
  padding: 16px 24px 24px;
  box-sizing: border-box;

  :deep(.t-button + .t-button) {
    margin-top: 12px;
  }
  .theme_reset {
    color: rgba(0,0,0,0.4);
  }
  .theme_download {
    height: 48px;
    width: 100%;
  }
}
</style>

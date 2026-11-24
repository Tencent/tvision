<template>
  <div
    :style="{
      width: '360px',
      background: 'var(--bg-color-card)',
      border: '1px solid var(--theme-component-border)',
    }"
  >
    <div class="color-content__content" :style="contentStyle">
      <div class="color-content__main">
        <p class="color-content__title">主题色</p>
        <t-row :gutter="[4, 4]" :style="{ marginLeft: '0' }">
          <t-col
            v-for="(theme, idx) in themes.slice(0, 3)"
            :key="idx"
            :span="3"
            :style="{ padding: '0' }"
          >
            <div
              :class="{
                'color-content__block': true,
                'is-active':
                  currentThemeColor === theme.value && !isMoreVisible,
              }"
              :style="{ paddingBottom: '4px', color: 'var(--text-secondary)' }"
            >
              <div
                class="color-content__item"
                @click="generateNewTheme(theme)"
                :class="{ 'is-active': currentThemeColor === theme.value }"
              >
                <div
                  :style="{
                    width: '64px',
                    height: '64px',
                    border: '1px solid var(--theme-component-border)',
                    'border-radius': '6px',
                    'background-color': theme.value,
                  }"
                >
                  <div v-html="theme.subtitle" />
                  <span v-if="currentThemeColor === theme.value"></span>
                </div>
              </div>
              <div class="color-content__item-title">{{ theme.title }}</div>
            </div>
          </t-col>
          <t-col :span="3" :style="{ padding: '0' }">
            <t-popup
              placement="bottom-left"
              showArrow
              trigger="hover"
              :attach="handleAttach"
              @visible-change="handleVisibleChange"
              overlayInnerClassName="popup-arrow"
              :overlayInnerStyle="{
                width: '340px',
                padding: '16px',
                borderRadius: '9px',
                marginTop: '8px',
              }"
            >
              <div
                :class="{
                  'color-content__block': true,
                  'is-active': isMoreVisible,
                }"
                :style="{
                  color: 'var(--text-secondary)',
                }"
              >
                <div class="color-content__item">
                  <div
                    :style="{
                      width: '64px',
                      height: '64px',
                      'border-radius': '6px',
                      position: 'relative',
                    }"
                  >
                    <canvas
                      id="canvas"
                      class="recommend-block"
                      width="32px"
                      height="32px"
                    ></canvas>
                  </div>
                </div>
                <div class="color-content__item-title">更多推荐</div>
              </div>
              <template #content>
                <p class="color-content__title" style="margin-bottom: 0px">
                  <discount-icon
                    size="20"
                    :style="{ marginRight: '9px', color: 'var(--text-primary)' }"
                  />
                  <span>{{ recommendThemes.title }}</span>
                </p>
                <p class="color-content__desc" v-if="recommendThemes.desc">
                  <span>{{ recommendThemes.desc }}</span>
                </p>
                <div class="color-content__flex">
                  <div
                    class="color-content__block"
                    style="background: none"
                    :key="idx"
                    v-for="(theme, idx) in recommendThemes.options"
                  >
                    <div
                      class="color-content__item"
                      @click="generateNewTheme(theme)"
                      :class="{
                        'is-active': currentThemeColor === theme.value,
                      }"
                      :style="{ color: 'var(--text-secondary)' }"
                    >
                      <div
                        :style="{
                          width: '64px',
                          height: '64px',
                          'border-radius': '6px',
                          'background-color': theme.value,
                          border: '1px solid var(--theme-component-border)',
                        }"
                      >
                        <div v-html="theme.subtitle" />
                      </div>
                    </div>
                  </div>
                </div>
                <t-divider style="margin: 16px 0" />
                <p class="color-content__title" style="margin-bottom: 0px">
                  <layers-icon
                    size="20"
                    :style="{ marginRight: '8px', color: 'var(--text-primary)' }"
                  />
                  <span>{{ sceneThemes.title }}</span>
                </p>
                <p class="color-content__desc" v-if="sceneThemes.desc">
                  <span>{{ sceneThemes.desc }}</span>
                </p>
                <div class="color-content__flex">
                  <div
                    class="color-content__block"
                    style="background: none"
                    :key="idx"
                    v-for="(theme, idx) in sceneThemes.options"
                  >
                    <div
                      class="color-content__item"
                      @click="generateNewTheme(theme)"
                      :class="{
                        'is-active': currentThemeColor === theme.value,
                      }"
                    >
                      <div
                        :style="{
                          width: '64px',
                          height: '64px',
                          border: '1px solid var(--theme-component-border)',
                          'border-radius': '6px',
                          'background-color': theme.value,
                        }"
                      >
                        <div v-html="theme.subtitle" />
                      </div>
                    </div>
                  </div>
                </div>
              </template>
            </t-popup>
          </t-col>
        </t-row>
        <!-- 自定义主题色部分 -->
        <t-popup
          placement="bottom-left"
          showArrow
          trigger="click"
          :destroyOnClose="true"
          :attach="handleAttach"
          :overlayInnerStyle="{ borderRadius: '9px' }"
        >
          <div class="color-content__custom">
            <div class="color-content__custom-inner">
              <div
                class="color-content__custom-top"
                :style="{
                  width: '100%',
                  'border-radius': '6px',
                  'background-color': currentThemeColor,
                }"
              >
                <p>hsv: {{ themeColorHsv }}</p>
                <p>rgb: {{ themeColorRgb }}</p>
              </div>
              <div class="color-content__custom-bottom">
                <div>
                  <p>自定义主题颜色</p>
                  <p :style="{ color: 'var(--text-secondary)' }">
                    HEX: {{ currentThemeColor.toUpperCase() }}
                  </p>
                </div>
                <edit-1-icon
                  size="20"
                  :style="{ marginRight: '8px', color: 'var(--text-primary)' }"
                />
              </div>
            </div>
          </div>
          <template #content>
            <color-picker-panel
              :color-modes="['monochrome']"
              :value="currentThemeColor"
              :swatchColors="null"
              :recentColors="null"
              format="HEX"
              @change="changeColor"
            />
          </template>
        </t-popup>
      </div>
    </div>
  </div>
</template>
<script lang="jsx">
import {
  Row as TRow,
  Col as TCol,
  Popup as TPopup,
  Divider as TDivider,
  ColorPickerPanel
} from 'tdesign-vue-next'
import {
  Edit1Icon,
  LayersIcon,
  DiscountIcon
} from 'tdesign-icons-vue-next'
import { Color } from 'tvision-color'
import {
  handleAttach,
  generateTvNewTheme
  // updateBrandMain
} from '../../common/utils'
import {
  DEFAULT_THEME,
  RECOMMEND_THEMES,
  SCENE_THEMES
} from '../utils/theme'
import { colorAnimation } from '../../common/utils/animation'

export default {
  name: 'ColorContent',
  props: {
    top: Number,
    isRefresh: Boolean
  },
  components: {
    TRow,
    TCol,
    TDivider,
    TPopup,
    Edit1Icon,
    LayersIcon,
    DiscountIcon,
    ColorPickerPanel
  },
  data () {
    return {
      themes: DEFAULT_THEME,
      recommendThemes: RECOMMEND_THEMES,
      sceneThemes: SCENE_THEMES,
      currentThemeColor: DEFAULT_THEME[0].value,
      currentBrandIdx: 6,
      isMoreVisible: false
    }
  },
  computed: {
    themeColorRgb () {
      return `(${Color.colorTransform(
        this.currentThemeColor,
        'hex',
        'rgb'
      ).join(',')})`
    },
    themeColorHsv () {
      return `(${Color.colorTransform(
        this.currentThemeColor,
        'hex',
        'hsv'
      ).join(',')})`
    },
    contentStyle () {
      const clientHeight = window.innerHeight
      return {
        overflowY: 'scroll',
        height: `${clientHeight - (this.top || 0) - 128}px`
      }
    }
  },
  mounted () {
    const currentThemeColor = window
      .getComputedStyle(document.documentElement)
      .getPropertyValue('--theme-generator-brand-main')
      .toLocaleLowerCase()
      .trim()
    if (currentThemeColor) {
      this.currentThemeColor = currentThemeColor
    }
    this.$nextTick(() => {
      colorAnimation()
    })
  },
  methods: {
    handleVisibleChange (v) {
      this.isMoreVisible = v
    },
    handleAttach,
    changeColor (hex) {
      this.generateNewTheme({
        name: 'custom_' + hex,
        title: '自定义',
        value: hex
      })
    },
    generateNewTheme (theme) {
      this.currentThemeColor = theme.value
      generateTvNewTheme(theme)
      this.$emit('brand-color-change', theme.value)
    }
  }
}
</script>
<style scoped lang="less">
:deep(.t-popup[data-popper-placement="bottom-end"] .t-popup__arrow) {
  left: calc(100% - 16px * 2) !important;
}

.color-content {
  &__content {
    padding: 0;
    overflow: auto;

    &:hover {
      &::-webkit-scrollbar-thumb {
        background-color: var(--bg-color-scroll);
      }
    }

    &::-webkit-scrollbar {
      width: 12px;
      background: transparent;
    }

    &::-webkit-scrollbar-thumb {
      border-radius: 6px;
      border: 4px solid transparent;
      background-clip: content-box;
      background-color: transparent;
    }
  }

  :deep(.t-divider__horizontal) {
    margin: 16px 0;
  }

  &__main {
    // padding: 12px 4px 16px 16px;
    padding: 20px 12px 20px 24px;
  }

  &__title {
    font-size: 16px;
    color: var(--text-primary);
    font-weight: 600;
    margin: 0 0 8px 0;
    line-height: 24px;
    display: flex;
    align-items: center;
  }

  &__subtitle {
    font-size: 12px;
    margin: 4px 0 10px 0;

    button {
      margin-right: 8px;
      width: 30px;
      height: 30px;
    }
  }

  &__desc {
    font-size: 14px;
    margin: 4px 0 10px 0;
    color: var(--td-font-gray-2);
  }

  &__flex {
    display: flex;
    flex-wrap: wrap;
    margin: 0 -2px;
    > div {
      margin: 2px;
    }
  }

  &__block {
    line-height: 18px;
    font-size: 12px;
    text-align: center;
    border-radius: 9px;
    cursor: pointer;
    width: 72px;
    // height: 72px;
    transition: background 0.2s;
    background-color: #eee;
    padding-bottom: 4px;

    .recommend-block {
      transform: scale(2);
      transform-origin: top left;
      position: absolute;
      top: 0;
      left: 0;
      border-radius: 3px;
    }
  }
  &__item {
    border-radius: 9px;
    width: 72px;
    height: 72px;
    border: 1px solid transparent;
    display: flex;
    justify-content: center;
    align-items: center;
    font-size: 12px;
    color: var(--text-secondary);
    transition: all 0.2s cubic-bezier(0.38, 0, 0.24, 1);

    &:hover {
      color: var(--text-secondary-hover);
      scale: 1.05;
    }

    &.is-active {
      border: 1px solid var(--theme-generator-brand-main);
    }

    > div {
      color: var(--td-font-white-1);
    }

    &-title {
      font-size: 12px;
      line-height: 20px;
      text-align: center;
    }
  }

  &__custom {
    margin: 16px 0px;
    padding: 2px;
    height: 106px;
    background: conic-gradient(
      from 180deg at 50% 50%,
      #00c3ff 0,
      var(--theme-generator-brand-main) 120deg,
      var(--theme-generator-brand-main) 180deg,

      #4ceb1b 290.62deg,
      #00c3ff 360deg
    );
    border-radius: 9px;
    cursor: pointer;
    transition: padding 0.2s;
    &:hover {
      padding: 4px;
    }
    &-inner {
      background-color: var(--bg-color-card);
      padding: 2px 2px 4px 2px;
      border-radius: 7px;
      max-height: 100%;
    }
    &-top {
      box-sizing: border-box;
      padding: 4px 8px;
      font-family: ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas,
        "Liberation Mono", monospace;

      > p {
        color: var(--td-font-white-3);
        margin: 0;
        line-height: 20px;
        font-size: 12px;
      }
    }

    &-bottom {
      padding: 4px 8px;
      display: flex;
      justify-content: space-between;
      align-items: center;

      p {
        margin: 0;
        line-height: 22px;
        font-size: 14px;

        &:first-child {
          color: var(--text-primary);
          font-weight: 600;
        }
        &:last-child {
          font-family: ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas,
            "Liberation Mono", monospace;
        }
      }
    }
  }

  &__generate-mode {
    display: flex;
    justify-content: space-between;

    &-btn {
      display: flex;
      cursor: pointer;
      align-items: center;
      justify-content: center;
      height: 40px;
      width: 118px;
      border-radius: 8px;
      &.is-active {
        background: conic-gradient(
          from 180deg at 50% 50%,
          #00c3ff 0,
          var(--theme-generator-brand-main) 120deg,
          var(--theme-generator-brand-main) 180deg,

          #4ceb1b 290.62deg,
          #00c3ff 360deg
        );
      }
      &-inner {
        border-radius: 6px;
        border: 2px solid var(--bg-color-card);
        display: flex;
        align-items: center;
        justify-content: center;
        color: var(--text-anti);
        width: 113px;
        height: 36px;
        font-size: 12px;
        line-height: 20px;
      }
    }
  }

  :deep(.t-popup_content) {
    box-sizing: border-box;
  }
}
</style>

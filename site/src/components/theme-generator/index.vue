<template>
  <div class="theme-generator" ref="generator">
    <capsule
      @trigger-visible="handleTriggerVisible"
      :drawerVisible="visible"
    />
    <panel-drawer
      :drawerVisible="visible"
      :theme="defTheme"
      :propsTop="propsTop"
      @panel-drawer-visible="handleDrawerVisible"
      @brand-color-change="handleBrandColorChange"
    />
  </div>
</template>

<script>
import PanelDrawer from './panel-drawer/drawer.vue'
import Capsule from './capsule/index.vue'
import {
  CUSTOM_THEME_KEY,
  updateBrandMain,
  parseTheme
} from './common/utils'

// import { defaultTheme } from './common/Themes/const'
// import { generateNewTheme } from './common/utils'

const defaultTheme = {
  name: '默认主题',
  subtitleText: 'TDesign Original',
  value: '#0052D9'
}

export default {
  components: {
    PanelDrawer,
    Capsule
  },
  props: {
    propsTop: String,
    showSetting: {
      type: [Boolean, String]
    }
  },
  inject: ['themeData', 'changeTheme'],
  data () {
    return {
      refresh: false,
      visible: 0,
      defTheme: defaultTheme
    }
  },
  mounted () {
    updateBrandMain('#0052d9')
  },
  methods: {
    handleTriggerVisible () {
      this.visible = true
    },
    handleDrawerVisible (v) {
      this.visible = v
      this.$emit('panel-drawer-visible', v)
    },
    handleClickSetting () {
      this.$emit('click-setting')
      this.visible = false
    },
    handleBrandColorChange () {
      const themes = parseTheme(window.sessionStorage.getItem(CUSTOM_THEME_KEY) || null)
      if (themes) {
        const { light, dark } = themes
        // TODO: 修改调用方式
        window.themeManager.register(light.name, light.options)
        window.themeManager.register(dark.name, dark.options)
        this.changeTheme({
          light: light.name,
          dark: dark.name
        })
      } else {
        this.changeTheme({
          light: 'tvision',
          dark: 'tvision.dark'
        })
      }
    }
  }
}
</script>

<style lang="less" scoped>
@import "../../../../node_modules/tdesign-vue-next/dist/tdesign.css";

@media screen and (max-width: 960px) {
  .theme-generator {
    display: none;
  }
}
</style>

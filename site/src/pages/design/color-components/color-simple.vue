<template>
  <div>
    <t-radio-group variant="default-filled" v-model="overrideTab">
      <t-radio-button value="Hex">Hex</t-radio-button>
      <t-radio-button value="RGB">RGB</t-radio-button>
      <t-radio-button value="HSL">HSL</t-radio-button>
      <t-radio-button value="Less">Less</t-radio-button>
      <t-radio-button value="HCT">HCT</t-radio-button>
    </t-radio-group>

    <div
      class="tdesign-color-theme"
      @click="copyColor(overrideColorComputed[0][3])"
      :style="{background: overrideColorComputed[0][0]}">
      <p>{{ overrideColorComputed[0][1] }}</p>
      <div class="tdesign-color-theme-b">
        <p>{{ overrideColorComputed[0][3] }}</p>
      </div>
    </div>

    <div class="override-colors">
      <div
        class="override-color scale-transition"
        :style="{ background: items[0] }"
        v-for="items in overrideColorComputed.slice(1)"
        :key="items[0]"
        @click="copyColor(items[3])">
        <div>{{ items[1] }}</div>
        <div>{{ items[3] }}</div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'color-simple',
  desc: 'Tvision 系统建议色板',
  props: {
    copyColor: {
      type: Function
    }
  },
  computed: {
    overrideColorComputed () {
      const current = this.overrideTab
      const colors = []
      this.overrideColor.forEach((v) => {
        const color = [v[0], v[1]]
        color[3] = this[`hexTo${current}`](v[0].substring(1, 7))
        colors.push(color)
      })
      return colors
    }
  },
  methods: {
    hexToHex (hex) { return `#${hex}` },
    hexToRGB (hex) {
      // 将十六进制颜色代码转换为RGB格式
      const r = parseInt(hex.substring(0, 2), 16)
      const g = parseInt(hex.substring(2, 4), 16)
      const b = parseInt(hex.substring(4, 6), 16)
      // 返回RGB格式的代码
      return 'rgb(' + r.toFixed(0) + ', ' + g.toFixed(0) + ', ' + b.toFixed(0) + ')'
    },
    hexToHSL (hex) {
      // 将十六进制颜色代码转换为RGB格式
      const r = parseInt(hex.substring(0, 2), 16) / 255
      const g = parseInt(hex.substring(2, 4), 16) / 255
      const b = parseInt(hex.substring(4, 6), 16) / 255

      // 计算RGB值中的最大值和最小值
      const max = Math.max(r, g, b)
      const min = Math.min(r, g, b)

      // 计算色调（H）
      let h
      if (max === min) {
        h = 0
      } else if (max === r) {
        h = (60 * ((g - b) / (max - min))) % 360
      } else if (max === g) {
        h = 60 * ((b - r) / (max - min)) + 120
      } else {
        h = 60 * ((r - g) / (max - min)) + 240
      }

      // 计算饱和度（S）
      let s
      if (max === 0 || min === 1) {
        s = 0
      } else {
        s = (max - min) / (1 - Math.abs(max + min - 1))
      }

      // 计算亮度（L）
      const l = (max + min) / 2

      // 返回HSL格式的代码
      return 'hsl(' + h.toFixed(0) + ', ' + s.toFixed(0) * 100 + '%, ' + l.toFixed(0) * 100 + '%)'
    },
    hexToLess (hex) {
      // 将十六进制颜色代码转换为RGB格式
      const r = parseInt(hex.substring(0, 2), 16)
      const g = parseInt(hex.substring(2, 4), 16)
      const b = parseInt(hex.substring(4, 6), 16)

      // 返回Less格式的代码
      return '@color: rgb(' + r + ', ' + g + ', ' + b + ');'
    },
    hexToHCT (hex) {
      // 将十六进制颜色代码转换为RGB格式
      const r = parseInt(hex.substring(0, 2), 16) / 255
      const g = parseInt(hex.substring(2, 4), 16) / 255
      const b = parseInt(hex.substring(4, 6), 16) / 255

      // 计算RGB值中的最大值和最小值
      const max = Math.max(r, g, b)
      const min = Math.min(r, g, b)

      // 计算色相（H）
      let h
      if (max === min) {
        h = 0
      } else if (max === r) {
        h = 60 * ((g - b) / (max - min)) % 360
      } else if (max === g) {
        h = 60 * ((b - r) / (max - min)) + 120
      } else {
        h = 60 * ((r - g) / (max - min)) + 240
      }

      // 计算色调（C）
      const c = max - min

      // 计算亮度（T）
      const t = (max + min) / 2

      // 返回HCT格式的代码
      return 'hct(' + h.toFixed(0) + ', ' + (c.toFixed(0) * 100) + '%, ' + (t.toFixed(0) * 100) + '%)'
    }
  },
  data () {
    return {
      overrideTab: 'Hex',
      overrideColor: [
        ['#0052d9', 'Tencent Blue'],
        ['#029CD4', 'Cyan'],
        ['#2BA471', 'Green'],
        ['#F5BA18', 'Yellow'],
        ['#E37318', 'Orange'],
        ['#D54941', 'Red'],
        ['#E851B3', 'Pink'],
        ['#8E56DD', 'Purple']
      ]
    }
  }
}
</script>

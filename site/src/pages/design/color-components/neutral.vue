<template>
  <div class="tdesign-color-neutral">
    <div class="tdesign-color-neutral-l">
      <div class="tdesign-color-neutral-l-lists" style="margin-bottom: 24px;">
        <div class="tdesign-color-neutral-l-list border" @click="copyColor(`${item.rightTxt}${colorOpacity[item.alpha]}`)"
          v-for="(item, index) in listNeutralLeft.slice(0, 2)" :key="index"
          :style="swatchStyle(item)">
          <span>{{ item.leftTxt }}</span>
          <span>{{ `${item.alpha}%` }} {{ item.rightTxt }}</span>
        </div>
      </div>
      <div class="tdesign-color-neutral-l-lists">
        <div class="tdesign-color-neutral-l-list" @click="copyColor(`${item.rightTxt}${colorOpacity[item.alpha]}`)"
          v-for="(item, index) in listNeutralLeft.slice(2)" :key="index"
          :style="swatchStyle(item)">
          <span>{{ item.leftTxt }}</span>
          <span>{{ `${item.alpha}%` }} {{ item.rightTxt }}</span>
        </div>
      </div>
    </div>
    <div class="tdesign-color-neutral-r">
      <img src="../assets/color/neutra-color-1.png" />
    </div>
  </div>
</template>

<script>
export default {
  name: 'translator',
  props: {
    copyColor: {
      type: Function
    }
  },
  methods: {
    swatchStyle (item) {
      const alpha = item.alpha / 100
      const foreground = this.parseHexColor(item.rightTxt)
      // 中性色是透明度色阶，按白色底合成出不透明预览色，避免随页面深浅主题变化导致对比度失效
      const rgb = foreground.map(channel => Math.round(channel * alpha + 0xff * (1 - alpha)))
      const backgroundLuminance = this.getRelativeLuminance(rgb)
      const darkColor = 'rgba(0, 0, 0, 0.6)'
      // 深色文字带透明度，需要先与底色合成再计算对比度
      const darkLuminance = this.getRelativeLuminance(rgb.map(channel => Math.round(channel * 0.4)))
      const darkContrast = this.getContrastRatio(darkLuminance, backgroundLuminance)
      const lightContrast = this.getContrastRatio(1, backgroundLuminance)
      return {
        background: `rgb(${rgb.join(', ')})`,
        color: darkContrast > lightContrast ? darkColor : '#ffffff'
      }
    },
    parseHexColor (hex) {
      const value = hex.replace('#', '')
      return [0, 2, 4].map(index => parseInt(value.slice(index, index + 2), 16))
    },
    getRelativeLuminance (rgb) {
      const [r, g, b] = rgb.map((channel) => {
        const value = channel / 255
        return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
      })
      return 0.2126 * r + 0.7152 * g + 0.0722 * b
    },
    getContrastRatio (luminance1, luminance2) {
      const lighter = Math.max(luminance1, luminance2)
      const darker = Math.min(luminance1, luminance2)
      return (lighter + 0.05) / (darker + 0.05)
    }
  },
  data () {
    return {
      colorOpacity: {
        100: 'ff',
        99: 'fc',
        98: 'fa',
        97: 'f7',
        96: 'f5',
        95: 'f2',
        94: 'f0',
        93: 'ed',
        92: 'eb',
        91: 'e8',
        90: 'e6',
        89: 'e3',
        88: 'e0',
        87: 'de',
        86: 'db',
        85: 'd9',
        84: 'd6',
        83: 'd4',
        82: 'd1',
        81: 'cf',
        80: 'cc',
        79: 'c9',
        78: 'c7',
        77: 'c4',
        76: 'c2',
        75: 'bf',
        74: 'bd',
        73: 'ba',
        72: 'b8',
        71: 'b5',
        70: 'b3',
        69: 'b0',
        68: 'ad',
        67: 'ab',
        66: 'a8',
        65: 'a6',
        64: 'a3',
        63: 'a1',
        62: '9e',
        61: '9c',
        60: '99',
        59: '96',
        58: '94',
        57: '91',
        56: '8f',
        55: '8c',
        54: '8a',
        53: '87',
        52: '85',
        51: '82',
        50: '80',
        49: '7d',
        48: '7a',
        47: '78',
        46: '75',
        45: '73',
        44: '70',
        43: '6e',
        42: '6b',
        41: '69',
        40: '66',
        39: '63',
        38: '61',
        37: '5e',
        36: '5c',
        35: '59',
        34: '57',
        33: '54',
        32: '52',
        31: '4f',
        30: '4d',
        29: '4a',
        28: '47',
        27: '45',
        26: '42',
        25: '40',
        24: '3d',
        23: '3b',
        22: '38',
        21: '36',
        20: '33',
        19: '30',
        18: '2e',
        17: '2b',
        16: '29',
        15: '26',
        14: '24',
        13: '21',
        12: '1f',
        11: '1c',
        10: '1a',
        9: '17',
        8: '14',
        7: '12',
        6: '0f',
        5: '0d',
        4: '0a',
        3: '08',
        2: '05',
        1: '03',
        0: '00'
      },

      listNeutralLeft: [
        {
          leftTxt: 'neutral1',
          rightTxt: '#FFFFFF',
          alpha: 100
        },
        {
          leftTxt: 'neutral2',
          rightTxt: '#FFFFFF',
          alpha: 95
        },
        {
          leftTxt: 'neutral3',
          rightTxt: '#181818',
          alpha: 5
        },
        {
          leftTxt: 'neutral4',
          rightTxt: '#181818',
          alpha: 10
        },
        {
          leftTxt: 'neutral5',
          rightTxt: '#181818',
          alpha: 15
        },
        {
          leftTxt: 'neutral6',
          rightTxt: '#181818',
          alpha: 20
        },
        {
          leftTxt: 'neutral7',
          rightTxt: '#181818',
          alpha: 25
        },
        {
          leftTxt: 'neutral8',
          rightTxt: '#181818',
          alpha: 30
        },
        {
          leftTxt: 'neutral9',
          rightTxt: '#181818',
          alpha: 40
        },
        {
          leftTxt: 'neutral10',
          rightTxt: '#181818',
          alpha: 50
        },
        {
          leftTxt: 'neutral11',
          rightTxt: '#181818',
          alpha: 60
        },
        {
          leftTxt: 'neutral12',
          rightTxt: '#181818',
          alpha: 70
        },
        {
          leftTxt: 'neutral13',
          rightTxt: '#181818',
          alpha: 80
        },
        {
          leftTxt: 'neutral14',
          rightTxt: '#181818',
          alpha: 90
        }
      ]
    }
  }

}
</script>

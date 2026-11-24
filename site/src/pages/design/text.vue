<template>
  <td-doc-content>
    <td-doc-header slot="doc-header" ref="tdDocHeader"></td-doc-header>
    <div ref="article" name="DOC" class="doc-values">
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

      <h2>概览</h2>
      <p>TVision文字系统基于腾讯设计体系，结合数据可视化的具体场景和原则制定设计指南，提升图表文字的识别、理解、阅读效率，并达成系统的一致性。</p>

      <h2>字体</h2>
      <h3>中西文</h3>
      <p>图表设计中的文字主要用于清晰描述图表、传递数据，因此通常选择易读、简洁的字体，保证用户能够轻松理解图表信息。在Web端，通常选择系统字体，因为可以确保图表在不同的设备和操作系统上保持一致的呈现效果，并减小加载时间。</p>

      <table>
        <thead>
          <tr>
            <th style="text-align: left;">操作系统</th>
            <th style="text-align: left;">字体推荐</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td style="text-align: left;">macOS</td>
            <td style="text-align: left;">PingFang</td>
          </tr>
          <tr>
            <td style="text-align: left;">Windows</td>
            <td style="text-align: left;">Microsoft yahei</td>
          </tr>
        </tbody>
      </table>

      <pre><code>-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,Hiragino Sans GB,Microsoft YaHei UI,Microsoft YaHei,Source Han Sans CN,sans-serif,Apple Color Emoji,Segoe UI Emoji,Segoe UI Symbol</code></pre>

      <h3>展示型数值</h3>
      <p>展示型数值（常见于环图、仪表盘、水波图），推荐使用 TCloud Number，有更好的可读性。</p>

      <img src="./assets/text/text-1.png" />

      <h2>字阶</h2>
      <p>字阶由字号、行距共同构成，影响图表的阅读顺序和阅读效率。根据信息的重要程度和优先级来选择合适的字阶，能让用户按照正确的顺序阅读图表。TVision延续了TDesign的字阶定义，在图表中应用建立起视觉层级。</p>

      <table>
        <thead>
          <tr>
            <th style="text-align: left;">颜色</th>
            <th style="text-align: left;"></th>
            <th style="text-align: left;">适用场景</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="item in fontSize" :key="item.text">
            <td style="text-align: left;">
              <span class="text-bg">{{ item.text }}</span>
              <span
                :style="{'line-height': `${item.lineheight}px`, 'font-size': `${item.fontsize}px`}"
              >
                <span>{{ item.fontsize }}px </span>
                <span>行高{{ item.lineheight }}px</span>
              </span>
            </td>
            <td style="text-align: left;">
              <div :style="{background: item.bg, height: 24, margin: '0 20px'}"></div>
            </td>
            <td style="text-align: left;">
              <div>{{ item.scene }}</div>
            </td>
          </tr>
        </tbody>
      </table>

      <h2>字色</h2>
      <p>文字颜色也是建立视觉层级的有效手段。TVision延续TDesign的字体颜色定义方式，在图表中呈现色彩层级。</p>

      <table>
        <thead>
          <tr>
            <th style="text-align: left;">颜色</th>
            <th style="text-align: left;"></th>
            <th style="text-align: left;">适用场景</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="item in textColor" :key="item.text">
            <td style="text-align: left; font-weight: 400;">
              <span class="text-bg">{{ item.text }}</span>
              <span>{{ item.opacity }} </span>
              <span>{{ item.color }}</span>
            </td>
            <td style="text-align: left;">
              <div @click="copyColor(item.bg)" class="text-color" :style="{background: item.bg }"></div>
            </td>
            <td style="text-align: left;">
              <div>{{ item.scene }}</div>
            </td>
          </tr>
        </tbody>
      </table>

      <h2>视觉层级示意</h2>
      <img src="./assets/text/text-2.png" />
    </div>
    <tvision-footer slot="doc-footer" />
  </td-doc-content>
</template>

<script>
import anchorMixin from '../mixins/anchor'

export default {
  mixins: [anchorMixin],
  data () {
    return {
      fontSize: [
        {
          text: 'fontsize2',
          lineheight: 20,
          fontsize: 12,
          scene: '轴标题、轴标签、数据标签、tooltip标签、图例'
        },
        {
          text: 'fontsize3',
          lineheight: 22,
          fontsize: 14,
          scene: 'tooltip主标题'
        },
        {
          text: 'fontsize4',
          lineheight: 24,
          fontsize: 16,
          scene: '图表标题'
        },
        {
          text: 'fontsize5',
          lineheight: 28,
          fontsize: 20,
          scene: '展示型文字'
        },
        {
          text: 'fontsize9',
          lineheight: 56,
          fontsize: 28,
          scene: '展示型数值'
        }
      ],
      textColor: [
        {
          text: 'fontgray1',
          opacity: '26%',
          color: '#000000',
          bg: '#00000042',
          scene: '图例非激活态'
        },
        {
          text: 'fontgray2',
          opacity: '40%',
          color: '#000000',
          bg: '#00000066',
          scene: '轴标题、轴标签'
        },
        {
          text: 'fontgray3',
          opacity: '60%',
          color: '#000000',
          bg: '#00000099',
          scene: '图例、tooltip标签、数据标签'
        },
        {
          text: 'fontgray4',
          opacity: '90%',
          color: '#000000',
          bg: '#000000E5',
          scene: '图表标题、tooltip主标题、展示型数值、展示型文字'
        }
      ]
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
    },
    copyColor (color) {
      if ('clipboard' in navigator) {
        navigator.clipboard.writeText(color)
        this.$message.success('复制成功')
        return
      }

      const textarea = document.createElement('textarea')
      textarea.textContent = color
      textarea.style.width = 0
      textarea.style.height = 0
      document.body.appendChild(textarea)

      const selection = document.getSelection()
      const range = document.createRange()
      range.selectNode(textarea)
      selection.removeAllRanges()
      selection.addRange(range)

      document.execCommand('copy')
      selection.removeAllRanges()
      document.body.removeChild(textarea)

      this.$message.success('复制成功')
    }
  }
}
</script>

<style lang="less">
.text-bg {
  height: 20px;
  color: rgba(0, 0, 0, 0.6);
  font-family: 'PingFang SC';
  font-style: normal;
  font-weight: 400;
  font-size: 12px;
  line-height: 20px;
  padding: 2px 8px;
  background: rgba(24, 24, 24, 0.05);
  border-radius: 26px;
  display: inline-flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  margin-right: 16px;
}
.text-color {
  height: 24px;
  margin: 0 20px;
  min-width: 200px;
  cursor: pointer;
  transition: all .2s;
  &:hover {
    transform: scale(1.04);
  }
}
</style>

<template>
  <td-doc-content ref="tdDocContent">
    <td-doc-header ref="tdDocHeader" slot="doc-header" key="header" />
    <div class="doc-color-wrapper">
      <div ref="article" name="DOC" class="doc-color">
        <nav class="tdesign-toc_container" style="position: absolute; top: 328px;">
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

        <h2>概述</h2>
        <p>
          TVision可视化色彩体系，基于「精确、清晰、舒适、兼容」的基本原则，针对中后台场景处理色彩之间的对比与连贯，达到高效、生动、清晰的可视化效果。并在使用场景中满足 WCAG 2.1 (AA) 标准。
        </p>

        <h2>TVision 系统建议色板</h2>
        <p>TVision系统建议色板脱胎于腾讯设计体系，从腾讯蓝（Tencent Blue）出发，蕴含了科技创新、开放共享的品牌特质和生态理念，提供8色基础颜色供可视化图表使用。色彩重点处理色相区分度，提升图表清晰性，在使用场景中满足无障碍标准 WCAG2.1 与 APCA 的验证，同时兼顾色彩的舒适度，做到审美与可视化标准的平衡，使系统图表保持可用性与美观性的有效结合。</p>

        <colorSimple :copyColor="copyColor" />

        <h3>配色方案</h3>
        <p>
          系统色板包含7大类：单色色板（Single-color）、定性色板（Qualitative）、连续色板（Sequential）、发散色板（Diverging）、强调色板（Emphasize）、语义色板（Attribute），中性色板（Neutral）分别应用于不同类型数据。
        </p>


        <h3>1. 单色色板（Single-color）</h3>
        <strong>何时使用</strong>
        <p>
          单色色板适用于表现不需要区分类型的数据，对数据分类性没有要求，并希望以整洁的色彩来表现同类数据的不同值，避免过多色彩干扰数据阅读。例如销量排行，机构数量，常用于柱状图、折线图。
        </p>
        <img src="./assets/color/single-color-1.png" alt="">

        <h3>2. 定性色板（Qualitative）</h3>

        <eightQualitative />

        <h4>何时使用</h4>
        <p>
          定性色板适用于表达独立的、分类的多个数据，例如不同人群、不同类别、不同国家等，便于进行对比与区分。不建议使用在超过 8 种数据的情况下。
        </p>

        <h4>设计原则</h4>
        <p>
          定性色板为了表达不同类别数据的区别，注重色彩之间的区分度。依据人类普遍可命名的色相数量与大陆色彩描述语境，TVision 以腾讯蓝为核心，从视觉一致性的角度定义了以下 8 种颜色作为定性色板的基础色相，基于 CIE Lab Luminance 来调整主色之间的视觉平衡，并引入了delta E 2000 结合 WCAG 2.1 的方法来评估色板任意两色之间的区分度，在亮度平衡的情况下最大程度增强了 8 个色相之间的区分度。
        </p>

        <h4>使用原则</h4>
        <p>
          定性色板使用涉及顺序、数据语义，当数据不需结合色彩情感语义时，建议保持默认8色使用顺序来保证色相之间的区分度。部分线性图表（如监控场景）若需要使用非标准的更细线条，可以使用顺序中的跳位以增强细线之间的区分度。
        </p>

        <eightColor :copyColor="copyColor" />

        <h4>扩展24色使用顺序</h4>
        <p>
          当所需颜色数量更多时，通过基础8色扩展出24色，循环减淡、加深使用。如下图所示，使用顺序为 Q1➞Q2➞Q3。
        </p>

        <twentyfourColor :copyColor="copyColor" />

        <qualitativeSimple />

        <h3>3. 连续色板（Sequential）</h3>
        <h4>何时使用</h4>
        <p>连续色板适用于展示时序数据、空间数据，或是已呈梯度关系的分类数据，例如表示投票排名，一个地区的人口分布、热度分布....使用颜色的深浅来区分不同数据的分布和多少。</p>

        <h4>设计原则</h4>
        <p>连续色板通常用于表示同一事物中的数值大小、梯度的变化。常采用同色相颜色的不同明度和饱和度来表示，所以要求颜色具备高均匀度、大跨度。TVision 基于相邻色彩区分度选取了其中 8 色作为连续色板主色，引入 HCT 色彩空间，结合不同色相下饱和度及亮度插值拟合出优化曲线，保证色彩变化均匀，避免部分色相色阶过饱和，多色之间亮度均等。</p>

        <colorList :copyColor="copyColor" />

        <h4>使用原则</h4>
        <p>连续色板一般根据数据的递进关系由浅至深或由深至浅使用。连续色板一般只表示一类一个方向的梯度关系，若有两个及以上方向请参考发散色板。 </p>

        <h3>4. 发散色板（Diverging）</h3>
        <h4>何时使用</h4>
        <p>发散色板也适用于展示时序数据、空间数据，常用于展示数据从负数到0再到正数的连续变化，如一个地区的气温冷热分布。常采用从一种色相经过一个浅色再均匀过渡到另一种对立色相的表现方式，所以同样要求颜色具备高均匀度、大跨度。 </p>

        <h4>设计原则</h4>
        <p>TVision发散色板适用两种对立色相各自过渡到白色的表现方式，亮度计算方式与连续色板类似。由于分散色板常用互补色或对比色，需要考虑到兼容色盲人群，避免直接采用红绿/黄蓝颜色。 </p>

        <h4>使用原则</h4>
        <p>发散色板请参考TVision默认的三套对立色相色板，以满足普遍性的用户需求。其中，「红-蓝」、「橙-蓝」 色板可用于与温度、冷热有关的数据，紫-绿色板可用于与温度没有直接关联的数据，比如性能、变化率等。自定义发散色板对立色相时请注意色盲友好、性别友善设计。 </p>

        <diverging :copyColor="copyColor" />

        <h3>5. 强调色板（Emphasize）</h3>
        <h4>何时使用</h4>
        <p>当单色图表需要突出某一条重要的数据，可以使用强调色板。 </p>

        <h4>使用原则</h4>
        <p>强调色板可使用「中性色+品牌色」、「中性色+语义强调色」、「品牌色+语义强调色」的组合形式表达。中性色建议使用 Neutral 10，语义强调色使用可参考数据状态语义色彩。</p>

        <img src="./assets/color/emphasize-color-1.png" alt="" />

        <h3>6. 语义色板（Attribute）</h3>

        <p>不同色相具有各自的性格与表现。对具有特殊意义的数据，使用公认且合适的颜色，来传达含义。</p>

        <h4>语义色彩</h4>
        <p>当数据需要结合色彩情感语义，或图表中有UI类元素时，各色相的情感语义可参考： </p>

        <img src="./assets/color/attribute-color-1.png" alt="" />

        <p>在数据具有特定含义时，参考语义色板可以更精准传达图表含义：</p>
        <img src="./assets/color/attribute-color-2.png" alt="" />

        <h4>程度语义色彩</h4>
        <p>色彩可以表示程度的加深，在语义色板中用来表达有递进程度的内容，例如台风等级分布图。可节选部分顺序使用。 </p>

        <semantics :copyColor="copyColor" />

        <img src="./assets/color/attribute-color-3.png" alt="" />

        <h3>7. 中性色板（Neutral）</h3>

        <p>
          中性色主要用于表现图表中的信息层级，我们利用 CIE Lab 的亮度模型将中性色分为 14 色阶，递进自然。并为了兼容深浅模式与大屏可视化，TVision 统一使用透明度递进的中性色阶 <br />
          我们引入「组件海拔」的概念，去管理这些组件的层级关系。将组件的重要层级重新梳理，归为四类：次要信息、辅助信息、正文、强调信息。通过增加透明度来决定视觉上的「Z」轴的海拔层次。
        </p>

        <neutral :copyColor="copyColor" />

        <h3>带有品牌色倾向的中性色</h3>
        <p>
          在各层级的灰黑色中加入颜色倾向，可以突出品牌氛围，在强调色板中会有更协调的视觉表现。过程中使用了 RGB 混色模型，经过多次的尝试最终确定了品牌色的混合比例为 8%-12%，运用规则同普通中性色一致。
        </p>

        <neutralColor :copyColor="copyColor" />

        <h3>暗色模式</h3>
        <p>
          暗色模式是亮度友好的一种颜色主题，TVision 支持一键切换暗色模式图表，且保持与浅色模式一致的视觉对比度，以保证良好的阅读体验。
        </p>

        <!-- <img src="./assets/color/color-dark-mode.png" alt="" /> -->
        <darkMode :copyColor="copyColor" />

        <h5>设计原则</h5>
        <p>
          TVision 色板全部都有暗色模式下的映射色板，通过浅色模式的主题色可以获得整套对应的暗色色板，使用顺序与浅色色板一致。
        </p>
        <p>
          TVision 暗色色板通过 HCT 与 RGB 混色共同生成。将浅色色板统一降低 Tone 转化出来的暗部色阶往往过于饱和，为了提升阅读舒适性，并控制此类色阶在应用中的视觉层级，我们也降低了色彩饱和度，并通过计算与当前背景色的对比度制定色阶层级，来改善非黑色背景下的色阶连贯性。
        </p>
        <h5>转换器</h5>

        <translator :copyColor="copyColor" />

        <h3>大屏可视化</h3>
        <p>
          由于多数大屏可视化场景基于较大尺寸且长时间固定位置的屏幕来展示，大面积的浅色背景可能带来视觉疲劳，TVision 更建议使用 Neutral 14 等低亮度色作为背景色。
        </p>
        <p>
          在深色背景下，为了满足不同场景下可能需要更多的配色选择，TVision 将基础 8 色定性色板扩展至10色供使用。
        </p>

        <bigscreen :copyColor="copyColor" />

        <p>
          大屏可视化的更多色彩使用规范建设中…🚧
        </p>

        <h3>自定义色板</h3>
        <p>
          在已有自身品牌色的情况下，可以使用品牌色建立自定义色板，并结合带有品牌色倾向的中性色板来提升页面整体品牌视觉调性。
        </p>

        <h5>生成器</h5>

        <generate :copyColor="copyColor" />

        <h3>配色自查建议</h3>
        <p>
          为图表自定义配色时，请参考本表对色彩使用规范作出自查筛选，保证色彩可用性，符合 TVision 价值观。
        </p>

        <suggestion />

      </div>
    </div>
    <tvision-footer slot="doc-footer" />
  </td-doc-content>
</template>

<script>
import anchorMixin from '../mixins/anchor'
import colorSimple from './color-components/color-simple.vue'
import eightQualitative from './color-components/eight-qualitative.vue'
import eightColor from './color-components/eight-color.vue'
import twentyfourColor from './color-components/twentyfour-color.vue'
import qualitativeSimple from './color-components/qualitative-simple.vue'
import colorList from './color-components/color-list.vue'
import diverging from './color-components/diverging.vue'
import semantics from './color-components/semantics.vue'
import neutral from './color-components/neutral.vue'
import neutralColor from './color-components/neutral-color.vue'
import darkMode from './color-components/dark-mode.vue'
import translator from './color-components/translator.vue'
import bigscreen from './color-components/bigscreen.vue'
import generate from './color-components/generate.vue'
import suggestion from './color-components/suggestion.vue'

export default {
  mixins: [anchorMixin],
  components: {
    colorSimple,
    eightQualitative,
    eightColor,
    twentyfourColor,
    qualitativeSimple,
    colorList,
    diverging,
    semantics,
    neutral,
    neutralColor,
    darkMode,
    translator,
    bigscreen,
    generate,
    suggestion
  },
  mounted () {
    this.pageInit()
  },

  methods: {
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
    },
    pageInit () {
      const { meta } = this.$route
      this.$refs.tdDocHeader.docInfo = meta
      this.$refs.tdDocHeader.spline = meta.spline
    }
  }
}
</script>

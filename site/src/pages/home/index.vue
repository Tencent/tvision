<template>
  <section class="tdesign-homepage">
    <section class="main-page">
      <video
        src="./assets/bg.mp4"
        :controls="false"
        muted
        autoplay
        loop
        poster="./assets/bg-cover.png"
      ></video>
      <div class="banner-info">
        <div class="tvision-icon">
          <img :src="TVisionIcon" alt="">
        </div>
        <div class="tvision-text">
          企业级数据可视化解决方案
        </div>
        <div class="tvision-links">
          <t-button class="examples" @click="goTo('/tchart/chart')">全部示例</t-button>
          <t-button variant="outline" @click="goTo('/tchart/intro/quick-start')" class="start">快速开始</t-button>
          <div class="main-line"></div>
          <img :src="GitIcon" class="git-icon" @click="goToGit" alt="">
        </div>
      </div>
    </section>
    <section class="content-info">
      <div
        v-for="cards in contentCards"
        class="content-info-block"
        :key="cards.title"
      >
        <div class="content-info__title">
          <i></i>
          <div>{{ cards.title }}</div>
        </div>
        <div class="content-info-card__list">
          <div
            class="content-info__card"
            v-for="card in cards.cards"
            :key="card.title"
          >
            <h4>{{ card.title }}</h4>
            <small v-html="card.smallTitle"></small>
            <div :class="`mask ${card.maskId}`"></div>
            <div class="btns">
              <t-button
                variant="outline"
                theme="primary"
                v-for="btn in card.btns"
                :key="btn.txt"
                :disabled="btn.disabled"
                @click="goTo(btn.link)"
              >
                {{ btn.text }}
                <template #icon><chevron-right-icon /></template>
              </t-button>
            </div>
            <img class="bg" :src="card.bgImage" />
          </div>
        </div>
      </div>

      <div class="content-info-list">
        <h4 >诞生于腾讯，开源开放共享</h4>
        <small>
          由腾讯自研，沉淀来自
          <span style="font-size: 34px;font-weight: 600">20+</span>
          团队的可视化项目经验，
          <span style="font-size: 34px;font-weight: 600">300+</span>
          项目正在使用，采用MIT许可协议规范，始终保持开源协作的心态，提供高质量的图表库</small>
      </div>
    </section>
    <td-backtop />
    <tvision-footer :style="footerStyle" />
  </section>
</template>

<script lang="jsx">
import TVisionIcon from './assets/TVision.svg'
import GitIcon from './assets/git.svg'
import performance from './assets/01.png'
import moreTech from './assets/02.png'
import moreChart from './assets/03.png'
import professional from './assets/04.png'
import guide from './assets/05.png'
import resource from './assets/06.png'
import { ChevronRightIcon } from 'tdesign-icons-vue-next'

export default {
  name: 'site-home',
  components: {
    ChevronRightIcon
  },
  data () {
    return {
      TVisionIcon,
      GitIcon,
      contentCards: [
        {
          title: '让数据呈现没有瓶颈',
          cards: [
            {
              title: '优秀的渲染性能',
              smallTitle: '采用分层渲染、局部刷新方案，<br />即使大数据场景，图表依然流畅无卡顿。',
              btns: [
                { text: '性能测评', link: '', disabled: true }
              ],
              bgImage: performance,
              maskId: 'mask-01'
            },
            {
              title: '多技术栈实现',
              smallTitle: '支持业界主流的 React / Vue / Vue Next / JS<br />前端开发技术栈。',
              btns: [
                { text: '快速开始', link: '/tchart/intro/quick-start' }
              ],
              bgImage: moreTech,
              maskId: 'mask-02'
            },
            {
              title: '丰富的特色图表',
              smallTitle: '提供拓扑图等多种特色图表，<br /> 提供丰富的API，业务可灵活定制。',
              btns: [
                { text: '图表示例', link: '/tchart/chart/overview' }
              ],
              bgImage: moreChart,
              maskId: 'mask-03'
            }
          ]
        },
        {
          title: '让可视化设计更专业',
          cards: [
            {
              title: '专业的设计规范',
              smallTitle: '继承TDesign设计语言，充分考虑数据可视化特征，提供图表设计规范和指导。',
              btns: [
                { text: '设计规范', link: '/design/principle' }
              ],
              bgImage: professional,
              maskId: 'mask-04'
            },
            {
              title: '实用的图表指南',
              smallTitle: '汇聚腾讯业务团队的设计经验提炼为指南，<br />帮助使用者正确应用图表组件。',
              btns: [
                { text: '图表用法', link: '/tchart/chart/line?tab=design' }
              ],
              bgImage: guide,
              maskId: 'mask-05'
            },
            {
              title: '高效的图表资源',
              smallTitle: '提供桌面图表 Sketch/Figma 等多种格式的设计资源， 提升可视化设计效率。',
              btns: [
                { text: '图表资源', link: '/source' }
              ],
              bgImage: resource,
              maskId: 'mask-06'
            }
          ]
        }
      ]
    }
  },

  computed: {
    footerStyle () {
      return {
        '--content-padding-right': '0',
        '--content-max-width': '1440px',
        '--content-padding-left-right': '48px',
        '--footer-inner-position': 'relative',
        '--footer-logo-position': 'unset'
      }
    }
  },

  watch: {

  },
  methods: {
    goTo (path) {
      if (!path) return
      if (path.startsWith('/')) {
        this.$router.push(path)
        return
      }
      window.open(path)
    },
    goToGit () {
      this.goTo('https://github.com/Tencent/tvision')
    }
  },
  mounted () {
  }
}
</script>

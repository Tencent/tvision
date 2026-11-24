<template>
  <td-doc-content>
    <td-doc-header slot="doc-header" ref="tdDocHeader" spline="principle.png" />
    <div ref="article" name="DOC" class="principles">
      <article v-for="(item, index) in config" :key="item.title" class="principle-card">
        <img class="principle-card__icon" :src="item.icon" alt="">
        <div class="principle-card__body">
          <span class="principle-card__number">{{ String(index + 1).padStart(2, '0') }}</span>
          <h2 class="principle-card__title">{{ item.title }}</h2>
          <span class="principle-card__summary">{{ item.summary }}</span>
          <p class="principle-card__description">{{ item.desc }}</p>
        </div>
      </article>
    </div>
    <tvision-footer slot="doc-footer" />
  </td-doc-content>
</template>

<script>
import precisionIcon from './assets/principle/precision.svg'
import compatibilityIcon from './assets/principle/compatibility.svg'
import clarityIcon from './assets/principle/clarity.svg'
import aestheticsIcon from './assets/principle/aesthetics.svg'

export default {
  data () {
    return {
      config: [
        {
          title: '精确',
          summary: '忠实呈现数据',
          desc: '保持数据与视觉表达的一致，避免误导解读。',
          icon: precisionIcon
        },
        {
          title: '清晰',
          summary: '突出信息重点',
          desc: '减少不必要的视觉元素，让主要信息更易识别。',
          icon: clarityIcon
        },
        {
          title: '舒适',
          summary: '保持视觉体验一致',
          desc: '合理使用色彩、文字和间距，降低阅读负担。',
          icon: aestheticsIcon
        },
        {
          title: '兼容',
          summary: '适应不同使用场景',
          desc: '考虑不同数据规模、内容长度与展示空间。',
          icon: compatibilityIcon
        }
      ]
    }
  },

  mounted () {
    this.$refs.tdDocHeader.docInfo = this.$route.meta
  }
}
</script>

<style lang="less" scoped>
.principles {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 24px;
  padding: 0 0 64px;
}

.principle-card {
  display: flex;
  gap: 24px;
  min-width: 0;
  box-sizing: border-box;
  padding: 28px;
  border: 1px solid var(--component-border, #e7e7e7);
  border-radius: 8px;
  background: var(--bg-color-container, #fff);
}

.principle-card__icon {
  flex: none;
  width: 64px;
  height: 64px;
}

.principle-card__body {
  min-width: 0;
}

.principle-card__number {
  color: var(--brand-main, #0052d9);
  font-size: 18px;
  font-weight: 600;
  line-height: 24px;
}

.principle-card__title {
  margin: 4px 0 12px;
  color: var(--text-primary, #181818);
  font-size: 22px;
  font-weight: 600;
  line-height: 30px;
}

.principle-card__summary {
  display: inline-block;
  padding: 3px 8px;
  border-radius: 4px;
  background: var(--brand-light, #ecf2fe);
  color: var(--brand-main, #0052d9);
  font-size: 14px;
  font-weight: 600;
  line-height: 22px;
}

.principle-card__description {
  margin: 16px 0 0;
  color: var(--text-secondary, #4b4b4b);
  font-size: 14px;
  line-height: 24px;
}

@media (max-width: 960px) {
  .principles {
    grid-template-columns: 1fr;
    gap: 16px;
    padding: 0 0 40px;
  }
}

@media (max-width: 480px) {
  .principle-card {
    gap: 16px;
    padding: 20px;
  }

  .principle-card__icon {
    width: 48px;
    height: 48px;
  }
}
</style>

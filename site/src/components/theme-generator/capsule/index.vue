<!-- eslint-disable vue/multi-word-component-names -->
<template>
  <div
    class="capsule"
    :style="{
      zIndex: 9999,
    }"
    v-show="!drawerVisible"
  >
    <div
      class="generator-btn"
      :style="{
        width: '48px',
        transition: 'width .3s',
      }"
    >
      <t-button
        variant="outline"
        shape="square"
        size="large"
        @click="triggerVisible"
      >
        <adjust-svg />
      </t-button>
    </div>
  </div>
</template>

<script>
import { Button as TButton } from 'tdesign-vue-next'
import AdjustSvg from './svg/AdjustSvg.vue'

export default {
  components: {
    TButton,
    AdjustSvg
  },
  props: {
    drawerVisible: { type: [Boolean, Number] }
  },
  methods: {
    triggerVisible () {
      this.$emit('trigger-visible')
    }
  }
}
</script>

<style lang="less" scoped>
@import "../../../../../node_modules/tdesign-vue-next/dist/tdesign.css";
@keyframes toConic {
  0% {
    background-position: 0 0;
  }
  100% {
    background-position: 100% 50%;
  }
}

@keyframes toPure {
  0% {
    background-position: 100% 50%;
  }
  100% {
    background-position: 0 0;
  }
}

.capsule {
  position: fixed;
  right: 24px;
  bottom: 24px;
  width: fit-content;
  // background-color: var(--bg-color-theme-transparent);
  // padding: 8px;
  backdrop-filter: blur(10px);
  // border-radius: 32px;
  &__theme-tab {
    transition: height 0.3s;
  }
  &__operation {
    display: flex;
  }
}
.generator-btn {
  height: 48px;
  // border-radius: 32px;
  border-radius: 4px;
  padding: 1px;
  background: linear-gradient(
    135deg,
    var(--theme-component-border),
    var(--theme-component-border),
    var(--theme-component-border),
    #006cfc,
    #05c4f4,
    #7ee94c
  );
  background-size: 400%;
  &.is-mouseleave {
    animation: toPure 0.5s cubic-bezier(0.38, 0, 0.24, 1);
  }
  :deep(.t-button--variant-text:hover) {
    background: var(--bg-color-container-hover);
  }
  :deep(.t-button) {
    height: 48px;
    width: 100%;
    // border-radius: 24px;
    border-radius: 4px;
    border: none;
    margin: auto;
    transition: transform 0.2s, color 0.2s;
    background-color: var(--bg-color-card);
    --ripple-color: transparent;
    color: var(--text-secondary);
  }

  &:hover {
    animation: toConic 0.5s cubic-bezier(0.38, 0, 0.24, 1) forwards;
    :deep(.t-button) {
      background-color: var(--bg-color-card);
      color: var(--text-primary);
    }
  }
}
</style>

<template>
  <div class="tv-defer-render" ref="el">
    <template v-if="visible">
      <slot />
    </template>
    <template v-else>
      <slot name="loading">
        <div class="tv-defer-render__placeholder"></div>
      </slot>
    </template>
  </div>
</template>

<script>
export default {
  props: {
    auto: { default: undefined },
    unmountOnExit: Boolean
  },

  data () {
    return {
      visible: false
    }
  },

  mounted () {
    if (!window.IntersectionObserver) {
      this.visible = true
      this.$emit('show', true)
      return
    }
    const box = this.$refs.el
    if (box) {
      this.intersectionObserver = new IntersectionObserver((entries) => {
        if (entries[0].intersectionRatio <= 0) {
          if (this.unmountOnExit) this.visible = false
          return
        }
        this.show()
      })
      this.intersectionObserver.observe(box)
    }
    if (this.auto && window.requestIdleCallback) {
      this.requestId = window.requestIdleCallback(() => {
        this.requestId = 0
        this.show()
      })
    }
  },

  beforeUnmount () {
    this.clearObserver()
    if (this.requestId) {
      window.cancelIdleCallback(this.requestId)
    }
  },

  methods: {
    show () {
      if (this.visible || !this.$refs.el) {
        return
      }
      // setTimeout(() => {
      this.visible = true
      // }, 4000)
      if (!this.unmountOnExit) this.clearObserver()

      this.$emit('show', true)
    },
    clearObserver () {
      if (this.intersectionObserver && this.$refs.el) {
        this.intersectionObserver.unobserve(this.$refs.el)
        this.intersectionObserver = null
      }
    }
  }
}
</script>

<style lang="less">
.tv-defer-render {
  width: 100%;
  height: 100%;

  &__placeholder {
    width: 100%;
    height: 100%;
    background-color: var(--td-bg-color-secondarycontainer, #f3f3f3);
  }
}
</style>

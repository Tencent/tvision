<template>
  <div class="color-bigscreen-wrapper">
    <div class="color-item scale-transition" v-for="item in primaryColor" :key="item[0]"
      :style="{ background: item[0] }"
      @click="copyColor(item[0])">
      {{ item[1] }}</div>
  </div>
</template>

<script>
export default {
  name: 'bigscreen',
  props: {
    copyColor: {
      type: Function
    }
  },
  data () {
    return {
      primaryColor: [
        ['#2174FF', 'Blue'],
        ['#3CB1FB', 'Cyan'],
        ['#00C3C3', 'Mint'],
        ['#2BA471', 'Green'],
        ['#8EBA36', 'Lime'],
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

<style lang="less" scoped>
.color-bigscreen-wrapper {
  box-sizing: border-box;
  background-color: #181818;
  border-radius: 6px;
  padding: 32px;
  display: flex;
  flex-wrap: wrap;
  gap: 7px;
  .color-item {
    box-sizing: border-box;
    font-family: 'PingFang SC';
    font-style: normal;
    font-weight: 500;
    font-size: 14px;
    line-height: 22px;
    padding-top: 8px;
    padding-left: 12px;
    aspect-ratio: 1;
    border-radius: 6px;
    color: #fff;
    width: 72px;
    height: 72px;
  }
}
</style>

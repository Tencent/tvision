<template>
  <div class="attribute">
    <div class="attribute-colors">
      <div @click="copyColor(color[0])" class="attribute-color" v-for="(color, index) in attribute" :key="index"
        :style="{ background: color[0], color: color[2] || '#fff' }">{{ color[1] }}</div>
    </div>
    <div class="linear-bar" :style="{ background: linearBg, color: 'red' }"></div>
  </div>
</template>

<script>
export default {
  name: 'semantics',
  props: {
    copyColor: {
      type: Function
    }
  },
  data () {
    return {
      attribute: [
        // 背景色，文字内容，文字颜色
        ['#18181880', 'Neutral'],
        ['#477BFF', 'Light\nBlue'],
        ['#0052D9', 'Blue'],
        ['#029CD4', 'Cyan'],
        ['#2BA471', 'Green'],
        ['#FFCE61', 'Light\nYellow', '#000000e6'], // 此属性的文字是黑色，其余的是白色
        ['#F5BA18', 'Yellow'],
        ['#E37318', 'Orange'],
        ['#D54941', 'Red'],
        ['#AD352F', 'Dark\nRed']
      ]
    }
  },
  computed: {
    linearBg () {
      const step = 100 / 9
      const bgs = this.attribute.map((v, index) => `${v[0]} ${index * step.toFixed(2)}%`).join(', ')
      return `linear-gradient(90deg, ${bgs})`
    }
  }
}
</script>

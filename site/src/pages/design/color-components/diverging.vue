<template>
  <div class="diverging">
    <div class="diverging-item" v-for="divergingColors in diverging" :key="divergingColors.title">
      <div class="title">{{ divergingColors.title }}</div>
      <div class="diverging-colors">
        <div class="diverging-color" @click="copyColor(item.rightTxt)" v-for="(item, index) in divergingColors.colors"
          :key="index" :style="{ background: item }"></div>
      </div>
      <div v-if="divergingColors.line" class="line"></div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'diverging',
  props: {
    copyColor: {
      type: Function
    }
  },
  data () {
    return {
      diverging: [
        {
          title: 'Red - Blue',
          line: true,
          colors: [
            '#490002',
            '#881F1C',
            '#D54941',
            '#FF9285',
            '#FFD8D2',
            '#F5F5F5',
            '#D9E1FF',
            '#8EABFF',
            '#366EF4',
            '#003CAB',
            '#001A57'
          ]
        },
        {
          title: 'Orange - Blue',
          line: true,
          colors: [
            '#3B1700',
            '#713300',
            '#BE5A00',
            '#FA9550',
            '#FFD9C2',
            '#F5F5F5',
            '#D9E1FF',
            '#8EABFF',
            '#366EF4',
            '#003CAB',
            '#001A57'
          ]
        },
        {
          title: 'Purple - Green',
          colors: [
            '#280057',
            '#5610A4',
            '#8E56DD',
            '#C69CFF',
            '#EEDCFF',
            '#F5F5F5',
            '#C6F3D7',
            '#56C08D',
            '#008858',
            '#005334',
            '#002515'
          ]
        }
      ]
    }
  }

}
</script>

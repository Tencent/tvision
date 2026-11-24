<template>
  <div class="qualitative-color-2" style="height: 182px">
    <div class="desc">扩展24色使用顺序</div>
    <div class="item-container">
      <div class="rank">
        <div v-for="item in [1,2,3]" :key="item">{{ `Q${item}` }}</div>
      </div>
      <div class="item-container1">
        <div
          class="item-color scale-transition"
          v-for="(item, index) in Qualitative"
          :key="item[0]"
          :style="{ background: item[0] }"
          @click="copyRangeColor(index)"
        >
          {{ item[0] }}
        </div>
      </div>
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
  data () {
    return {
      Qualitative: [
        ['#0052D9', 'Blue'],
        ['#029CD4', 'Cyan'],
        ['#2BA471', 'Green'],
        ['#F5BA18', 'Yellow '],
        ['#E37318', 'Orange'],
        ['#D54941', 'Red'],
        ['#E851B3', 'Pink '],
        ['#8E56DD', 'Purple'],
        ['#618DFF', ''],
        ['#85D3FF', ''],
        ['#92DAB2', ''],
        ['#FFE7B5', ''],
        ['#FFB98C', ''],
        ['#FF9285', ''],
        ['#FFAEDC', ''],
        ['#C69CFF', ''],
        ['#002A7C', ''],
        ['#00668E', ''],
        ['#006C45', ''],
        ['#B38500', ''],
        ['#954500', ''],
        ['#881F1C', ''],
        ['#A12279', ''],
        ['#5610A4', '']
      ]
    }
  },
  methods: {
    copyRangeColor (index) {
      const color = this.Qualitative.slice(0, index).map(v => v[0]).join(', ')
      this.copyColor(color)
    }
  }

}

</script>

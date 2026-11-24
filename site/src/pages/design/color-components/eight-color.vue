<template>
  <div class="qualitative-color-2">
    <div class="desc">8色使用顺序</div>
    <div class="item-container">
      <div style="width: 24px;height: 24px;"></div>
      <div
        class="item-color scale-transition"
        v-for="item in Qualitative.slice(0, 8)"
        :key="item[0]"
        :style="{ background: item[0] }"
        @click="copyColor(item[0])"
      >
        {{ item[0] }}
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
  }

}

</script>

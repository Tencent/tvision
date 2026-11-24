<template>
  <div class="neutral-color">
    <t-color-picker
      v-model="neutralColor"
      :colorModes="['monochrome']"
      :format="'HEX'"
    />

    <div class="color-2">
      <div class="neutral-item scale-transition" v-for="(item, index) in neutralColors.slice(0, 2)" :key="index"
        :style="{ background: item }" @click="copyColor(item)"></div>
    </div>

    <div class="color-12">
      <div class="neutral-item scale-transition" v-for="(item, index) in neutralColors.slice(2)" :key="index"
        :style="{ background: item }" @click="copyColor(item)"></div>
    </div>
  </div>
</template>

<script>
import { Color } from 'tvision-color';
export default {
  name: 'translator',
  props: {
    copyColor: {
      type: Function
    }
  },
  data () {
    return {
      neutralColor: '#0052D9',
    }
  },
  computed: {
    neutralColors () {
      const colors = Color.getNeutralColor(this.neutralColor);
      console.log(this.neutralColor, colors)
      return colors;
    }
  }

}
</script>

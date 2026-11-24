<template>
  <div class="color-translator">
    <div class="translator-ctrl">
      <t-form :labelAlign="'top'">
        <t-form-item>
          <t-color-picker
            v-model="neutralColor"
            :colorModes="['monochrome']"
            :format="'HEX'"
          />
        </t-form-item>
        <t-form-item label="色阶数量" name="colorCount">
          <t-input-number :min="6" :max="12" v-model="colorCount" placeholder="色阶数量" />
        </t-form-item>
        <t-form-item label="保留输入色" name="colorCount">
          <t-switch size="large" v-model="checked"></t-switch>
        </t-form-item>
      </t-form>
    </div>
    <div class="translator-line"></div>
    <div class="translator-wrapper">
      <div class="color-block left-block">
        <div
          class="item-color scale-transition"
          v-for="item in colorBlock"
          :key="item"
          :style="{background: item}"
          @click="copyColor(item)"
        ></div>
      </div>
      <div class="color-block right-block">
        <div
          class="item-color scale-transition"
          v-for="item in colorBlock.slice().reverse()"
          :key="item"
          :style="{background: item}"
          @click="copyColor(item)"
        ></div>
      </div>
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
      checked: true,
      neutralColor: '#0052D9',
      colorCount: 10,
    }
  },
  computed: {
    colorBlock() {
      const cs = Color.getColorGradations({
        colors: [this.neutralColor],
        step: this.colorCount,
        remainInput: this.checked, // 是否保留输入色
      });
      console.log(cs);
      return cs[0].colors;
    }
  }

}
</script>

<style lang="less">
.color-translator {
  width: 100%;
  border: 1px solid #DCDCDC;
  border-radius: 6px;
  display: flex;
  .translator-ctrl {
    flex: 1;
    padding: 32px;
  }
  .translator-line {
    width: 1px;
    background-color: #E7E7E7;
    margin: 32px 0;
  }
  .translator-wrapper {
    flex: 2;
    display: flex;
    .color-block {
      flex: 1;
      .item-color {
        width: 100%;
        height: 48px;

      }
    }
    .left-block {
      padding: 32px 0 32px 25px;
      &:first-child {
        border-top-left-radius: 6px;
      }
      &:last-child {
        border-bottom-left-radius: 6px;
      }
    }
    .right-block {
      padding: 32px 31px 32px 0;
      background-color: #181818;
      &:first-child {
        border-top-right-radius: 6px;
      }
      &:last-child {
        border-bottom-right-radius: 6px;
      }
    }
  }

}
</style>

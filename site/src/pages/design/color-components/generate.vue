<template>
  <div class="color-generate">
    <div class="generate-ctrl">
      <t-form :labelAlign="'top'">
        <t-form-item>
          <t-color-picker
            v-model="neutralColor"
            :colorModes="['monochrome']"
            :format="'HEX'"
          />
        </t-form-item>
        <t-form-item label="色板数量" name="colorCount">
          <t-input-number min="5" max="24" v-model="colorCount" placeholder="色板数量" />
        </t-form-item>
        <!-- <t-form-item label="色阶数量" name="colorCount">
          <t-input-number min="5" max="20" v-model="colorCount" placeholder="色阶数量" />
        </t-form-item> -->
      </t-form>

      <!-- <div class="visite-t7">*完整功能请访问
        <a>TVision-T7</a>
      </div> -->
    </div>
    <div class="generate-line"></div>
    <div class="generate-wrapper">
      <!-- <t-radio-group variant="default-filled" v-model="overrideTab">
        <t-radio-button value="Hex">Hex</t-radio-button>
        <t-radio-button value="RGB">RGB</t-radio-button>
        <t-radio-button value="HSL">HSL</t-radio-button>
        <t-radio-button value="Less">Less</t-radio-button>
        <t-radio-button value="HCT">HCT</t-radio-button>
      </t-radio-group> -->
      <div class="color-generate-wrapper">
        <div class="color-item scale-transition" v-for="item in primaryColor" :key="item"
          :style="{ background: item }"
          @click="copyColor(item)"></div>
      </div>
    </div>
  </div>
</template>

<script>
import { Color } from 'tvision-color';
export default {
  name: 'generate',
  props: {
    copyColor: {
      type: Function
    }
  },
  data () {
    return {
      neutralColor: '#0052D9',
      colorCount: 8,
      overrideTab: 'Hex',
    }
  },
  computed: {
    primaryColor() {
      const cs = Color.getRandomPalette({
        color: this.neutralColor,
        number: this.colorCount,
        colorGamut: 'bright',
      });
      return cs;
    }
  }
}
</script>

<style lang="less">
.color-generate {
  min-height: 196px;
  width: 100%;
  border: 1px solid #DCDCDC;
  border-radius: 6px;
  display: flex;
  padding: 32px;
  box-sizing: border-box;
  .visite-t7 {
    margin-top: 24px;
    font-family: 'PingFang SC';
    font-style: normal;
    font-weight: 400;
    font-size: 12px;
    line-height: 20px;
    color: rgba(0, 0, 0, 0.4);
  }
  .generate-ctrl {
    flex: 1;
  }
  .generate-line {
    width: 1px;
    background-color: #E7E7E7;
  }
  .generate-wrapper {
    flex: 1.5;
      padding: 0 25px;
    .color-generate-wrapper {
      // margin-top: 40px;
      box-sizing: border-box;
      display: flex;
      flex-wrap: wrap;
      gap: 7px;
      .color-item {
        box-sizing: border-box;
        aspect-ratio: 1;
        border-radius: 6px;
        color: #fff;
        width: 50px;
        height: 50px;
      }
    }
  }

}
</style>

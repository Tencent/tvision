<template>
  <div>
    <div class="tdesign-color-features">
      <div class="tdesign-color-features-lists" v-for="(item, index) in listFeatures" :key="index">
        <div class="tdesign-color-features-list" @click="copyColor(listLi.rightTxt)" v-for="(listLi, itemIndex) in item"
          :key="itemIndex" :style="{ background: listLi.rightTxt }">
          <p class="tdesign-color-features-bottomTxt" v-if="listLi.topTitle">{{ listLi.topTitle }}</p>
          <p class="tdesign-color-features-topTxt">
            <span>{{ listLi.leftTxt }}</span>
            <span>{{ listLi.rightTxt }}</span>
          </p>
        </div>
      </div>
    </div>

    <div class="tdesign-color-expand tdesign-color-features">
      <div class="tdesign-color-features-lists" v-for="(item, index) in listExpand" :key="index">
        <div class="tdesign-color-features-list" @click="copyColor(listLi.rightTxt)" v-for="(listLi, itemIndex) in item"
          :key="itemIndex" :style="{ background: listLi.rightTxt }">
          <p class="tdesign-color-expand-item">
            <span>{{ listLi.leftTxt }}</span>
            <span>{{ listLi.rightTxt }}</span>
          </p>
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
      // 发散色1
      listFeatures: {
        list: [
          {
            topTitle: 'Contrast Ratio 6.54:1',
            leftTxt: 'Blue7 品牌色',
            rightTxt: '#0052d9'
          },
          {
            leftTxt: 'Blue1',
            rightTxt: '#f2f3ff'
          },
          {
            leftTxt: 'Blue2',
            rightTxt: '#d9e1ff'
          },
          {
            leftTxt: 'Blue3',
            rightTxt: '#b5c7ff'
          },
          {
            leftTxt: 'Blue4',
            rightTxt: '#8eabff'
          },
          {
            leftTxt: 'Blue5',
            rightTxt: '#618dff'
          },
          {
            leftTxt: 'Blue6',
            rightTxt: '#366ef4'
          },
          {
            leftTxt: 'Blue7',
            rightTxt: '#0052d9'
          },
          {
            leftTxt: 'Blue8',
            rightTxt: '#003cab'
          },
          {
            leftTxt: 'Blue9',
            rightTxt: '#002a7c'
          },
          {
            leftTxt: 'Blue10',
            rightTxt: '#001a57'
          }
        ],
        list1: [
          {
            leftTxt: 'Cyan5',
            rightTxt: '#029cd4'
          },
          {
            leftTxt: 'Cyan1',
            rightTxt: '#e8f5ff'
          },
          {
            leftTxt: 'Cyan2',
            rightTxt: '#c4e8ff'
          },
          {
            leftTxt: 'Cyan3',
            rightTxt: '#85d3ff'
          },
          {
            leftTxt: 'Cyan4',
            rightTxt: '#41b8f2'
          },
          {
            leftTxt: 'Cyan5',
            rightTxt: '#029cd4'
          },
          {
            leftTxt: 'Cyan6',
            rightTxt: '#0080b0'
          },
          {
            leftTxt: 'Cyan7',
            rightTxt: '#00668e'
          },
          {
            leftTxt: 'Cyan8',
            rightTxt: '#004e6d'
          },
          {
            leftTxt: 'Cyan9',
            rightTxt: '#003850'
          },
          {
            leftTxt: 'Cyan10',
            rightTxt: '#002536'
          }
        ],
        list2: [
          {
            topTitle: 'Contrast Ratio 3.16:1',
            leftTxt: 'Green5 成功色',
            rightTxt: '#2ba471'
          },
          {
            leftTxt: 'Green1',
            rightTxt: '#e3f9e9'
          },
          {
            leftTxt: 'Green2',
            rightTxt: '#c6f3d7'
          },
          {
            leftTxt: 'Green3',
            rightTxt: '#92dab2'
          },
          {
            leftTxt: 'Green4',
            rightTxt: '#56c08d'
          },
          {
            leftTxt: 'Green5',
            rightTxt: '#2ba471'
          },
          {
            leftTxt: 'Green6',
            rightTxt: '#008858'
          },
          {
            leftTxt: 'Green7',
            rightTxt: '#006c45'
          },
          {
            leftTxt: 'Green8',
            rightTxt: '#005334'
          },
          {
            leftTxt: 'Green9',
            rightTxt: '#003b23'
          },
          {
            leftTxt: 'Green10',
            rightTxt: '#002515'
          }
        ],
        list3: [
          {
            leftTxt: 'Yellow4',
            rightTxt: '#f5ba18'
          },
          {
            leftTxt: 'Yellow1',
            rightTxt: '#fff5e4'
          },
          {
            leftTxt: 'Yellow2',
            rightTxt: '#ffe7b5'
          },
          {
            leftTxt: 'Yellow3',
            rightTxt: '#ffd36d'
          },
          {
            leftTxt: 'Yellow4',
            rightTxt: '#f5ba18'
          },
          {
            leftTxt: 'Yellow5',
            rightTxt: '#d8a100'
          },
          {
            leftTxt: 'Yellow6',
            rightTxt: '#b38500'
          },
          {
            leftTxt: 'Yellow7',
            rightTxt: '#8b6600'
          },
          {
            leftTxt: 'Yellow8',
            rightTxt: '#654900'
          },
          {
            leftTxt: 'Yellow9',
            rightTxt: '#443000'
          },
          {
            leftTxt: 'Yellow10',
            rightTxt: '#2b1d00'
          }
        ]
      },
      // 发散色2
      listExpand: {
        list: [
          {
            topTitle: 'Contrast Ratio 3.12:1',
            leftTxt: 'Orange5 告警色',
            rightTxt: '#e37318'
          },
          {
            leftTxt: 'Orange1',
            rightTxt: '#fff1e9'
          },
          {
            leftTxt: 'Orange2',
            rightTxt: '#ffd9c2'
          },
          {
            leftTxt: 'Orange3',
            rightTxt: '#ffb98c'
          },
          {
            leftTxt: 'Orange4',
            rightTxt: '#fa9550'
          },
          {
            leftTxt: 'Orange5',
            rightTxt: '#e37318'
          },
          {
            leftTxt: 'Orange6',
            rightTxt: '#be5a00'
          },
          {
            leftTxt: 'Orange7',
            rightTxt: '#954500'
          },
          {
            leftTxt: 'Orange8',
            rightTxt: '#713300'
          },
          {
            leftTxt: 'Orange9',
            rightTxt: '#532300'
          },
          {
            leftTxt: 'Orange10',
            rightTxt: '#3b1700'
          }
        ],

        list1: [
          {
            topTitle: 'Contrast Ratio 4.32:1',
            leftTxt: 'Red6 错误色',
            rightTxt: '#d54941'
          },
          {
            leftTxt: 'Red1',
            rightTxt: '#fff0ed'
          },
          {
            leftTxt: 'Red2',
            rightTxt: '#ffd8d2'
          },
          {
            leftTxt: 'Red3',
            rightTxt: '#ffb9b0'
          },
          {
            leftTxt: 'Red4',
            rightTxt: '#ff9285'
          },
          {
            leftTxt: 'Red5',
            rightTxt: '#f6685d'
          },
          {
            leftTxt: 'Red6',
            rightTxt: '#d54941'
          },
          {
            leftTxt: 'Red7',
            rightTxt: '#ad352f'
          },
          {
            leftTxt: 'Red8',
            rightTxt: '#881f1c'
          },
          {
            leftTxt: 'Red9',
            rightTxt: '#68070a'
          },
          {
            leftTxt: 'Red10',
            rightTxt: '#490002'
          }
        ],
        list2: [
          {
            leftTxt: 'Pink5',
            rightTxt: '#e851b3'
          },
          {
            leftTxt: 'Pink1',
            rightTxt: '#fff0f6'
          },
          {
            leftTxt: 'Pink2',
            rightTxt: '#ffd8eb'
          },
          {
            leftTxt: 'Pink3',
            rightTxt: '#ffaedc'
          },
          {
            leftTxt: 'Pink4',
            rightTxt: '#ff79cd'
          },
          {
            leftTxt: 'Pink5',
            rightTxt: '#e851b3'
          },
          {
            leftTxt: 'Pink6',
            rightTxt: '#c43695'
          },
          {
            leftTxt: 'Pink7',
            rightTxt: '#a12279'
          },
          {
            leftTxt: 'Pink8',
            rightTxt: '#800a5f'
          },
          {
            leftTxt: 'Pink9',
            rightTxt: '#610046'
          },
          {
            leftTxt: 'Pink10',
            rightTxt: '#43002f'
          }
        ],
        list3: [
          {
            leftTxt: 'Purple6',
            rightTxt: '#8e56dd'
          },
          {
            leftTxt: 'Purple1',
            rightTxt: '#fbf0ff'
          },
          {
            leftTxt: 'Purple2',
            rightTxt: '#eedcff'
          },
          {
            leftTxt: 'Purple3',
            rightTxt: '#dcbfff'
          },
          {
            leftTxt: 'Purple4',
            rightTxt: '#c69cff'
          },
          {
            leftTxt: 'Purple5',
            rightTxt: '#ad75fe'
          },
          {
            leftTxt: 'Purple6',
            rightTxt: '#8e56dd'
          },
          {
            leftTxt: 'Purple7',
            rightTxt: '#7137bf'
          },
          {
            leftTxt: 'Purple8',
            rightTxt: '#5610a4'
          },
          {
            leftTxt: 'Purple9',
            rightTxt: '#3b007b'
          },
          {
            leftTxt: 'Purple10',
            rightTxt: '#280057'
          }
        ]

      }
    }
  }

}
</script>

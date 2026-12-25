<template>
  <div class="color-dark-mode-wrapper">
    <div class="color-list">
      <div class="color-item scale-transition" v-for="item in primaryColor" :key="item[0]"
        :style="{ background: item[0] }" @click="copyColor(item[0])">
        {{ item[1] }}</div>
    </div>
    <div class="color-dark" :style="{'clip-path': `inset(0px ${100-sliderValue}% 0% 0%)`}">
      <div class="color-pie-chart">
        <tvision-charts chartType="pie" :options="pieOption" class="demo" theme="tvision.dark" />
      </div>
      <div class="color-stack-chart">
        <tvision-charts chartType="bar" :options="columnOption" class="demo" theme="tvision.dark" />
      </div>
      <div class="gary-line"></div>
    </div>
    <div class="color-light">
      <div class="color-pie-chart">
        <tvision-charts chartType="pie" :options="pieOption" class="demo" theme="tvision" />
      </div>
      <div class="color-stack-chart">
        <tvision-charts chartType="bar" :options="columnOption" class="demo" theme="tvision" />
      </div>
      <div class="gary-line"></div>
    </div>
    <div class="color-mode-ctrl">
      <svg xmlns="http://www.w3.org/2000/svg" width="20" height="21" viewBox="0 0 20 21" fill="none">
        <path
          d="M10.0001 3.1971C10.5253 3.1971 10.9512 2.77128 10.9512 2.24601C10.9512 1.72074 10.5253 1.29492 10.0001 1.29492C9.47482 1.29492 9.049 1.72074 9.049 2.24601C9.049 2.77128 9.47482 3.1971 10.0001 3.1971Z"
          fill="#FFBD2E" />
        <path
          d="M10 4.3384C6.84842 4.3384 4.29352 6.8933 4.29352 10.0449C4.29352 13.1965 6.84842 15.7514 10 15.7514C13.1517 15.7514 15.7066 13.1965 15.7066 10.0449C15.7066 6.8933 13.1517 4.3384 10 4.3384Z"
          fill="#FFBD2E" />
        <path
          d="M16.4675 4.52862C16.4675 5.05389 16.0416 5.47971 15.5164 5.47971C14.9911 5.47971 14.5653 5.05389 14.5653 4.52862C14.5653 4.00335 14.9911 3.57753 15.5164 3.57753C16.0416 3.57753 16.4675 4.00335 16.4675 4.52862Z"
          fill="#FFBD2E" />
        <path
          d="M17.799 10.996C18.3243 10.996 18.7501 10.5702 18.7501 10.0449C18.7501 9.51966 18.3243 9.09384 17.799 9.09384C17.2737 9.09384 16.8479 9.51966 16.8479 10.0449C16.8479 10.5702 17.2737 10.996 17.799 10.996Z"
          fill="#FFBD2E" />
        <path
          d="M16.4675 15.5612C16.4675 16.0865 16.0416 16.5123 15.5164 16.5123C14.9911 16.5123 14.5653 16.0865 14.5653 15.5612C14.5653 15.036 14.9911 14.6101 15.5164 14.6101C16.0416 14.6101 16.4675 15.036 16.4675 15.5612Z"
          fill="#FFBD2E" />
        <path
          d="M10.0001 18.7949C10.5253 18.7949 10.9512 18.3691 10.9512 17.8438C10.9512 17.3186 10.5253 16.8927 10.0001 16.8927C9.47482 16.8927 9.049 17.3186 9.049 17.8438C9.049 18.3691 9.47482 18.7949 10.0001 18.7949Z"
          fill="#FFBD2E" />
        <path
          d="M5.43481 15.5612C5.43481 16.0865 5.00899 16.5123 4.48373 16.5123C3.95846 16.5123 3.53264 16.0865 3.53264 15.5612C3.53264 15.036 3.95846 14.6101 4.48373 14.6101C5.00899 14.6101 5.43481 15.036 5.43481 15.5612Z"
          fill="#FFBD2E" />
        <path
          d="M2.20109 10.996C2.72636 10.996 3.15217 10.5702 3.15217 10.0449C3.15217 9.51966 2.72636 9.09384 2.20109 9.09384C1.67582 9.09384 1.25 9.51966 1.25 10.0449C1.25 10.5702 1.67582 10.996 2.20109 10.996Z"
          fill="#FFBD2E" />
        <path
          d="M5.43481 4.52862C5.43481 5.05389 5.00899 5.47971 4.48373 5.47971C3.95846 5.47971 3.53264 5.05389 3.53264 4.52862C3.53264 4.00335 3.95846 3.57753 4.48373 3.57753C5.00899 3.57753 5.43481 4.00335 5.43481 4.52862Z"
          fill="#FFBD2E" />
      </svg>
      <t-slider v-model="sliderValue" :step="0.5" />
      <svg xmlns="http://www.w3.org/2000/svg" width="20" height="21" viewBox="0 0 20 21" fill="none">
        <path
          d="M9.99993 3.16992C6.20294 3.16992 3.12488 6.24799 3.12488 10.045C3.12488 13.842 6.20294 16.92 9.99993 16.92C13.7969 16.92 16.875 13.842 16.875 10.045C16.875 9.5685 16.8264 9.10269 16.7337 8.65248C16.6752 8.36793 16.4282 8.16126 16.1378 8.15371C15.8474 8.14615 15.5901 8.33971 15.5168 8.62083C15.1411 10.0617 13.8302 11.1245 12.2727 11.1245C10.4212 11.1245 8.92039 9.62367 8.92039 7.77224C8.92039 6.21467 9.98319 4.90378 11.4241 4.52811C11.7052 4.45481 11.8988 4.19748 11.8912 3.90705C11.8836 3.61663 11.677 3.36971 11.3924 3.31115C10.9422 3.21849 10.4764 3.16992 9.99993 3.16992Z"
          fill="black" fill-opacity="0.56" />
      </svg>
    </div>
  </div>
</template>

<script>
export default {
  name: 'darkmode',
  props: {
    copyColor: {
      type: Function
    }
  },
  data () {
    return {
      sliderValue: 30,
      primaryColor: [
        ['#2174FF', 'Blue'],
        ['#3CB1FB', 'Cyan'],
        ['#2BA471', 'Green'],
        ['#F5BA18', 'Yellow'],
        ['#E37318', 'Orange'],
        ['#D54941', 'Red'],
        ['#E851B3', 'Pink'],
        ['#8E56DD', 'Purple']
      ],
      pieOption: {
        title: {
          text: '中国茶叶产量占比（%）',
          show: true
        },
        series: [
          {
            type: 'pie',
            data: [
              {
                name: '绿茶',
                value: 62.18
              },
              {
                name: '黑茶',
                value: 14.3
              },
              {
                name: '红茶',
                value: 11.6
              },
              {
                name: '乌龙茶',
                value: 9.45
              },
              {
                name: '白茶',
                value: 1.82
              },
              {
                name: '黄茶',
                value: 0.56
              }
            ]
          }
        ]
      },
      columnOption: {
        title: {
          text: '最近7天睡眠质量',
          show: true
        },
        xAxis: {
          data: ['day1', 'day2', 'day3', 'day4', 'day5', 'day6', 'day7']
        },
        yAxis: {
          type: 'value'
        },
        series: [
          {
            name: '深睡',
            type: 'bar',
            data: [110, 130, 100, 115, 95, 98, 97],
            stack: 'a',
            itemStyle: {
              barBorderWidth: 0.5,
              barBorderColor: '#fff'
            }
          },
          {
            name: '潜睡',
            type: 'bar',
            data: [263, 298, 310, 360, 410, 398, 956],
            stack: 'a',
            itemStyle: {
              barBorderWidth: 0.5,
              barBorderColor: '#fff'
            }
          },
          {
            name: '清醒',
            type: 'bar',
            data: [120, 100, 90, 150, 170, 200, 130],
            stack: 'a',
            itemStyle: {
              barBorderWidth: 0.5,
              barBorderColor: '#fff'
            }
          }
        ]
      }
    }
  },
  computed: {
  },

  mounted () {
  }
}
</script>

<style lang="less" scoped>
.color-dark-mode-wrapper {
  box-sizing: border-box;
  border: 1px solid #DCDCDC;
  border-radius: 6px;
  height: 564px;
  width: 100%;
  position: relative;
  overflow: hidden;
  .color-list {
    box-sizing: border-box;
    width: 100%;
    position: absolute;
    top: 0;
    height: 120px;
    padding: 0 67px;
    display: flex;
    justify-content: center;
    gap: 7px;
    padding-top: 32px;
    z-index: 3;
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
      width: 65px;
      height: 65px;
      color: #fff;
    }
  }

  .color-dark,
  .color-light {
    top: 0;
    left: 0;
    box-sizing: border-box;
    position: absolute;
    width: 100%;
    height: 100%;
    padding: 140px 67px 116px 67px;
    display: flex;
    justify-content: space-between;
    z-index: 1;
    .gary-line {
      position: absolute;
      background: #dcdcdc;
      height: 1px;
      width: 100%;
      bottom: 85px;
      left: 0;
    }
    .demo {
      height: 100%;
      width: 100%;
    }

    .color-pie-chart,
    .color-stack-chart {
      border: 1px solid #DCDCDC;
      border-radius: 3px;
      width: calc(50% - 12px);
    }
  }

  .color-dark {
    background: #181818;
    z-index: 2;
    .color-pie-chart, .color-stack-chart {
      border: 1px solid #313131;
    }
    .gary-line {
      background: #313131;
    }
  }

  // 对比示例固定为浅色底，不随站点深色模式变化
  .color-light {
    background: #ffffff;
  }

  .color-mode-ctrl {
    box-sizing: border-box;
    padding: 0 34px;
    display: flex;
    align-items: center;
    position: absolute;
    bottom: 0;
    left: 0;
    width: 100%;
    height: 85px;
    // border-top: 1px solid #DCDCDC;
    z-index: 3;
    svg {
      width: 20px;
      height: 20px;
    }

    .t-slider__container {
      margin: 0 25px;
    }
  }
}</style>

<template>
  <div class="qualitative-chart">
    <div class="chart-ctrl">
      <div class="title">数据个数</div>
      <t-input-number v-model="chartColorCount" theme="column"></t-input-number>
      <t-slider v-model="chartColorCount" :min="1" :max="12" />
    </div>
    <div class="line"></div>
    <div class="chart-container">
      <div>
        <tvision-charts class="demo" chartType="pie" :options="pieOption" :theme="chartTheme" />
      </div>
      <div>
        <tvision-charts class="demo" chartType="line" :options="lineOption" :theme="chartTheme" />
      </div>
      <div>
        <tvision-charts class="demo" chartType="bar" :options="barOption" :theme="chartTheme" />
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'qualitative',
  inject: ['siteTheme'],
  data() {
    return {
      chartColorCount: 6
    }
  },
  mounted() {
    // 延迟300ms触发一次window resize事件。以便于三等分图表可以正常布局
    setTimeout(function(){
      if(document.createEvent) {
          var event = document.createEvent("HTMLEvents");
          event.initEvent("resize", true, true);
          window.dispatchEvent(event);
      } else if(document.createEventObject) {
          window.fireEvent("onresize");
      }
    }, 300);
  },
  computed: {
    chartTheme() {
      return this.siteTheme === 'dark' ? 'tvision.dark' : 'tvision'
    },
    pieOption() {
      return {
        title: {
          text: '饼图图表',
          show: true
        },
        series: [
          {
            type: 'pie',
            data: [
              {
                name: '图例1',
                value: 62.18
              },
              {
                name: '图例2',
                value: 14.3
              },
              {
                name: '图例3',
                value: 11.6
              },
              {
                name: '图例4',
                value: 9.45
              },
              {
                name: '图例5',
                value: 1.82
              },
              {
                name: '图例6',
                value: 10.56
              },
              {
                name: '图例7',
                value: 56
              },
              {
                name: '图例8',
                value: 6
              },
              {
                name: '图例9',
                value: 56
              },
              {
                name: '图例10',
                value: 34.6
              },
              {
                name: '图例11',
                value: 2.56
              },
              {
                name: '图例12',
                value: 9
              }
            ].slice(0, this.chartColorCount)
          }
        ],
      }
    },
    lineOption() {
      return {
        title: {
          text: '折线图表',
          show: true
        },
        xAxis: {
          boundaryGap: false,
          data: ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月']
        },
        yAxis: {
          type: 'value'
        },
        series: [
          {
            name: '图例1',
            type: 'line',
            data: [510, 530, 355, 310, 420, 200, 510, 490, 520, 310, 328, 438]
          },
          {
            name: '图例2',
            type: 'line',
            data: [520, 1120, 688, 821, 50, 490, 1100, 30, 100, 632, 567, 677]
          },
          {
            name: '图例3',
            type: 'line',
            data: [250, 120, 688, 821, 500, 490, 1100, 10, 900, 62, 78, 677]
          },
          {
            name: '图例4',
            type: 'line',
            data: [420, 1120, 688, 821, 50, 350, 1100, 30, 300, 632, 100, 677]
          },
          {
            name: '图例5',
            type: 'line',
            data: [120, 1120, 688, 821, 500, 360, 1100, 671, 130, 62, 12, 677]
          },
          {
            name: '图例6',
            type: 'line',
            data: [220, 140, 688, 621, 155, 490, 100, 127, 100, 632, 576, 677]
          },
          {
            name: '图例7',
            type: 'line',
            data: [520, 1120, 688, 821, 500, 490, 100, 10, 1600, 62, 534, 677]
          },
          {
            name: '图例8',
            type: 'line',
            data: [520, 1120, 688, 821, 500, 490, 110, 346, 1300, 632, 878, 677]
          },
          {
            name: '图例9',
            type: 'line',
            data: [620, 1120, 688, 821, 200, 490, 100, 456, 300, 32, 237, 677]
          },
          {
            name: '图例10',
            type: 'line',
            data: [570, 1120, 688, 821, 120, 490, 236, 230, 349, 432, 400, 677]
          },
          {
            name: '图例11',
            type: 'line',
            data: [520, 1120, 688, 821, 80, 490, 235, 100, 1300, 32, 400, 67]
          },
          {
            name: '图例12',
            type: 'line',
            data: [520, 1120, 688, 821, 500, 490, 775, 555, 333, 632, 782, 677]
          }
        ].slice(0, this.chartColorCount)
      }
    },
    barOption() {
      return {
        title: {
          text: '柱状图表',
          show: true
        },
        xAxis: {
          data: ['2018', '2019']
        },
        yAxis: {
          type: 'value',
        },
        series: [
          {
            name: '图例1',
            type: 'bar',
            barWidth: '60%',
            data: [136, 152, 163, 152, 156]
          },
          {
            name: '图例2',
            type: 'bar',
            barWidth: '60%',
            data: [232, 215, 379, 351, 316]
          },
          {
            name: '图例3',
            type: 'bar',
            barWidth: '60%',
            data: [126, 100, 84, 251, 213]
          },
          {
            name: '图例4',
            type: 'bar',
            barWidth: '60%',
            data: [216, 267, 284, 251, 213]
          },
          {
            name: '图例5',
            type: 'bar',
            barWidth: '60%',
            data: [250, 307, 384, 251, 213]
          },
          {
            name: '图例6',
            type: 'bar',
            barWidth: '60%',
            data: [367, 367, 284, 251, 213]
          },
          {
            name: '图例7',
            type: 'bar',
            barWidth: '60%',
            data: [216, 267, 24, 251, 213]
          },
          {
            name: '图例8',
            type: 'bar',
            barWidth: '60%',
            data: [34, 167, 84, 251, 213]
          },
          {
            name: '图例9',
            type: 'bar',
            barWidth: '60%',
            data: [389, 67, 284, 251, 213]
          },
          {
            name: '图例10',
            type: 'bar',
            barWidth: '60%',
            data: [67, 37, 334, 251, 233]
          },
          {
            name: '图例11',
            type: 'bar',
            barWidth: '60%',
            data: [89, 367, 224, 251, 245]
          },
          {
            name: '图例12',
            type: 'bar',
            barWidth: '60%',
            data: [78, 37, 234, 21, 343]
          }
        ].slice(0, this.chartColorCount)
      }
    },
  }

}
</script>

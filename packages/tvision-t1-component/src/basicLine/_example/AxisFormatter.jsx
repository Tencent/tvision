import React from 'react';
import { BasicLine } from 'tvision-charts-component';

export default function AxisFormatter() {
  const options = {
    // 是否使用离线canvas，默认是使用离线canvas
    // useOfflineCanvas:false,
    // theme: 'dark',
    pointSelectedAnimation: true,
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: [
        0, 60, 120, 180, 240, 300, 360, 420, 480, 540, 600, 660, 720, 780, 840, 900, 960, 1020, 1080, 1140, 1200, 1260,
        1320, 1380, 1440, 1500, 1560, 1620, 1680, 1740, 1800, 1860, 1920, 1980, 2040, 2100, 2160, 2220, 2280, 2340,
        2400, 2460, 2520, 2580, 2640, 2700, 2760, 2820, 2880, 2940, 3000, 3060, 3120, 3180, 3240, 3300, 3360, 3420,
        3480, 3540,
      ],
      axisLabel: {
        autoHidden: false,
        formatter: value => `${value}s`,
      },
      splitLine: {
        show: true,
        lineStyle: {
          color: '#E5E5E5',
          width: 1,
          type: 'solid',
        },
      },
    },
    interaction: {
      hover: true,
    },
    tooltip: {
      trigger: 'axis',
      show: true,
      axisPointer: {
        // 坐标轴指示器，坐标轴触发有效
        type: 'cross', // 默认为直线，可选为：'line' | 'shadow'
        shadowStyle: {
          color: '#e5e5e5',
        },
      },
      enterable: true,
      position(params) {
        const { chartDom, tooltip, point } = params;
        const chartPositionX = chartDom.getBoundingClientRect().left + document.documentElement.scrollLeft;
        const tipX = point[0] + chartPositionX - tooltip.clientWidth;
        return [tipX, '98%'];
      },
    },
    // color: ['#8B3A62', '#7D9EC0', '#fff0aa'],
    dataZoom: [{ start: 0 }, { type: 'inside', show: false, showResetBtn: true, resetText: '重置', enable: true }],
    yAxis: [
      {
        type: 'value',
        axisLabel: {
          inside: false,
          formatter: value => `${value}M`,
        },
      },
      {
        type: 'value',
        axisLabel: { inside: false },
      },
    ],
    // legend: { data: ['降雨量', '湿度'] },
    legend: {
      show: false,
      // formatter: function(name) {
      //     return "test"
      // }
    },
    // color: ['#ff00ff'],
    dataSource: [
      {
        data: [
          35.84225777328988, 38.80013423924475, 31.852730939452407, 25.816049998447145, 29.239448714313685,
          26.08763323959265, 31.329912344731543, 25.975974952464576, 22.956049374107458, 22.67482351121012,
          23.74179638979069, 36.696269143706324, 39.07819999732125, 27.54534781974823, 25.972725980274927,
          28.140326187344137, 23.051936657350467, 24.60779776652515, 39.17819954983596, 33.71137708428648,
          28.21241665530353, 26.07047925866466, 33.72636209356018, 23.393451822342648, 26.11889776927676,
          26.184685622139064, 32.869505041793275, 33.35562051626631, 39.28294413356173, 22.312479631229657,
          27.5432718896786, 32.382020684057515, 21.514179534914646, 39.714499574799966, 28.894354392564825,
          35.216456197829814, 31.80180821612315, 23.115090001767694, 33.40004469539749, 20.420807685891837,
          32.961099250282224, 36.329163178133896, 36.84100064875195, 22.306304230250888, 21.695961650727575,
          38.64846205816723, 39.12422433306969, 38.842930600859944, 36.26043518863108, 30.615822439551653,
          26.064756162342213, 22.305218798603033, 32.9021428992869, 27.924492040570712, 24.220528512340636,
          29.490757380274847, 28.566413250256396, 32.29018339470023, 23.138780229320833, 38.11489182189301,
        ],
        type: 'line',
        smooth: false,
        name: 'ins-demo674-0',
        sampling: true,
        lineStyle: { normal: { width: 1 } },
        yAxisIndex: 0,
      },
    ],
  };

  return (
    <>
      <div>格式化 x 轴和 y 轴</div>
      <BasicLine height={500} {...options} />
    </>
  );
}

import React from 'react';
import { BasicLine } from 'tvision-charts-component';

export default function XaxisHideLine() {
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
      axisLabel: { show: false }, // 隐藏label
      axisTick: { show: false }, // 隐藏刻度线
      splitLine: { show: false }, // 隐藏刻度线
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
          28.867394604766705, 29.292293766535398, 28.025458191414216, 32.437089825725366, 26.56924886273954,
          22.73667074856889, 34.628257268795515, 28.122761247313903, 26.49659290840887, 23.895628499359496,
          37.45839772289956, 30.09901866253568, 24.47201347961031, 35.586229562513104, 31.16098031755026,
          23.000918470423283, 27.149298072022464, 20.723875655402423, 28.429253633584622, 39.1638507686433,
          36.57553026926004, 23.19566973954965, 24.816629303768337, 28.555535010618737, 30.87098325616449,
          20.39307806337859, 36.90435013087776, 35.12784269444208, 21.659941794260696, 32.41137573729546,
          31.150329162918425, 22.21186887629934, 34.25134454490875, 38.36786807742412, 29.308913148352943,
          30.511513004922914, 29.508978203964418, 32.24386784728017, 22.39617582076029, 34.81870472194064,
          34.58224558858718, 30.112785161305297, 32.11649329175198, 24.360068269665902, 20.830749631646228,
          23.775532368984745, 20.51339205717516, 34.790698397694094, 25.670716644597356, 31.11145850262246,
          37.721891742864976, 36.93149496176255, 23.217456520102928, 28.618001042374132, 29.375508421800415,
          33.80190289480271, 39.69421435838244, 26.75231481734179, 28.148078342791074, 25.587118804892594,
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
      <div>隐藏 x 轴</div>
      <BasicLine height={500} {...options} />
    </>
  );
}

import React from 'react';
import { BasicLine } from 'tvision-charts-component';

export default function LabelLine() {
  const options = {
    // 是否使用离线canvas，默认是使用离线canvas
    // useOfflineCanvas:false,
    // theme: 'dark',
    pointSelectedAnimation: true,
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: [0, 60, 120, 180, 240, 300, 360, 420, 480, 540],
      axisLabel: {
        autoHidden: false,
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
          37.79904216758467, 27.125250301837642, 24.02003895096223, 24.885652873549976, 23.38346278947867,
          21.744818720718232, 27.13729476792196, 37.647296608652, 38.576391558111474, 29.257637209770614,
        ],
        type: 'line',
        smooth: false,
        label: {
          show: true,
          position: 'top',
          formatter: item => `${item.getValue().toFixed(2)}M`,
        },
        name: 'ins-demo674-0',
        sampling: true,
        lineStyle: { normal: { width: 1 } },
        yAxisIndex: 0,
      },
    ],
  };

  return (
    <>
      <div>线上显示 label</div>
      <BasicLine height={500} {...options} />
    </>
  );
}

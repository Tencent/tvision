import React from 'react';
import { BasicBar } from 'tvision-charts-component';

export default function YaxisReverseZoomBar() {
  const options = {
    color: ['#3398DB'],
    tooltip: {
      trigger: 'axis',
      show: true,
      axisPointer: {
        // 坐标轴指示器，坐标轴触发有效
        type: 'shadow', // 默认为直线，可选为：'line' | 'shadow'
        shadowStyle: {
          color: '#e5e5e5',
        },
        clickStyle: {
          color: '#CED1F8',
        },
      },
      formatter(params) {
        const tar = params[1];
        return `${tar.axisValueLabel}<br/>${tar.seriesName} : ${tar.value}`;
      },
      itemSelect: true,
    },
    legend: {
      orient: 'vertical',
      x: 'left',
      show: false,
    },
    grid: { left: 0, right: 30, bottom: 0, top: 0, containLabel: false },
    dataZoom: [{ start: 0 }, { type: 'inside', show: false, showResetBtn: true, resetText: '重置', enable: true }],
    yAxis: {
      boundaryGap: true,
      axisLabel: {
        inside: false,
        show: true,
        // formatter: function (params) {
        //     var tar = params[1];
        //     // debugger
        //     return '';
        // }
      },
      type: 'category',
      data: ['总耗时', '函数1', '函数2', '函数3', '函数3', '函数5', '函数6'],
      axisTick: {
        alignWithLabel: true,
      },
      inverse: true,
    },
    xAxis: [
      {
        type: 'value',
        axisLine: { show: true, inside: false }, // 轴
        // 精度调节
        axisLabel: {
          show: true,
          inside: false,
          margin: 8,
          position: 'left',
          formatter(params) {
            // debugger
            return `${params}ms`;
          },
        },
      },
    ],
    dataSource: [
      {
        name: '辅助',
        type: 'bar',
        stack: 'a',
        barWidth: '60%',
        // showBackground: true,
        // backgroundStyle: {
        //     color: 'rgba(180, 180, 180, 0.2)'
        // },
        itemStyle: {
          barBorderColor: '#ffff',
          color: 'rgba(0,0,0,0)',
        },
        emphasis: {
          itemStyle: {
            barBorderColor: 'rgba(0,0,0,0)',
            color: 'rgba(0,0,0,0)',
          },
        },
        data: [0, 1700, 1400, 1200, 300, 200, 0],
        // data: [0]
      },
      {
        name: '耗时',
        type: 'bar',
        stack: 'a',
        barWidth: '60%',
        showBackground: true,
        backgroundStyle: {
          color: 'rgba(180, 180, 180, 0.2)',
          interval: true,
        },
        itemStyle: {
          barBorderColor: '#ffff',
          // color支持“字符串”和“数组”两种类型
          color: [
            'rgba(82, 157, 255, 0.9)',
            'rgba(120, 189, 109, 0.9)',
            'rgba(99, 205, 214, 0.9)',
            'rgba(114, 105, 240, 0.9)',
            'rgba(55, 191, 134, 0.9)',
            'rgba(255, 127, 71, 0.9)',
            'rgba(245, 78, 78, 0.9)',
            'rgba(164, 99, 214, 0.9)',
            'rgba( 219, 75, 142, 0.9)',
          ],
          // color: 'rgba(82, 157, 255, 0.9)',
        },
        label: {
          show: true,
          position: 'right',
          formatter(params) {
            return `${params}ms`;
          },
        },
        data: [2900, 1200, 3, 200, 900, 100, 200],
      },
    ],
  };

  return (
    <>
      <div>支持Y轴反序和缩放</div>
      <BasicBar height={500} {...options} />
    </>
  );
}

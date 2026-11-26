import React from 'react';
import { BasicBar } from 'tvision-charts-component';

export default function FixedWidthBar() {
  const options = {
    tooltip: {
      trigger: 'axis',
      show: true,
      type: 'time',
      axisPointer: {
        // 坐标轴指示器，坐标轴触发有效
        type: 'shadow', // 默认为直线，可选为：'line' | 'shadow'
        shadowStyle: {
          color: '#e5e5e5',
        },
      },
    },
    legend: {
      align: 'left',
      show: true,
    },
    grid: { left: 10, right: 10, bottom: 10, top: 10, containLabel: true },
    xAxis: {
      boundaryGap: true,
      axisLabel: {
        inside: false,
        //     formatter: (params) => {
        //      return '';
        //   }
      },
      type: 'category',
      data: ['0:00', '1:00', '2:00', '3:00', '4:00', '5:00', '6:00', '7:00', '8:00', '9:00'],
      axisTick: {
        alignWithLabel: true,
      },
    },
    yAxis: [
      {
        type: 'value',
        axisLine: { show: true, inside: false }, // 轴
        // 精度调节
        axisLabel: {
          show: true,
          inside: false,
          margin: 8,
        },
      },
    ],
    dataSource: [
      {
        name: '直接访问',
        type: 'bar',
        barWidth: 10,
        // stack:'a',
        data: [60, 80, 90, 10, 110, 260, 50, 200, 10, 150],
      },
      // {
      //     name: '请求数量',
      //     type: 'bar',
      //     barWidth: 100,
      //     stack:'a',
      //     data: [-100, 520, 20, 33, 39, 33, 22]
      // },
      // {
      //     name: '服务器数量',
      //     type: 'bar',
      //     barWidth: 100,
      //     stack:'a',
      //     data: [-110, 152, 120, 300, 390, 330, 122]
      // },
      // {
      //     name: 'IP数量',
      //     type: 'bar',
      //     barWidth: 100,
      //     data: [130, 112, 160, 90, 100, 30, 122]
      // },
      // {
      //     name: '日志level',
      //     type: 'bar',
      //     barWidth: 100,
      //     data: [130, 112, 160, 90, 100, 30, 122]
      // }
    ],
  };

  return (
    <>
      <div>固定宽度的柱状图</div>
      <BasicBar height={500} {...options} />
    </>
  );
}

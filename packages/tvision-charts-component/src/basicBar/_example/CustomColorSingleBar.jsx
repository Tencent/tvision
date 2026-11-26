import React from 'react';
import { BasicBar } from 'tvision-charts-component';

export default function CustomColorSingleBar() {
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
      data: ['0:00', '1:00', '2:00', '3:00', '4:00', '5:00', '6:00', '7:00', '8:00', '9:00', '10:00', '11:00', '12:00'],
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
        color: ['#529DFF', '#529DFF', '#529DFF', '#529DFF', '#529DFF', '#F54E4E', '#529DFF', '#529DFF', '#529DFF'],
        data: [60, 80, 90, 10, 110, 260, 50, 200, 10, 150, 200, 88, 120],
      },
    ],
  };

  return (
    <>
      <div>自定义单个柱子的颜色</div>
      <BasicBar height={500} {...options} />
    </>
  );
}

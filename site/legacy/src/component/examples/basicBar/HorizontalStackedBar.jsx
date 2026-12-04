import React from 'react';
import { BasicBar } from 'tvision-charts-component';

export default function HorizontalStackedBar() {
  const options = {
    color: ['#3398DB'],
    tooltip: {
      trigger: 'axis',
      show: true,
      axisPointer: {
        type: 'shadow',
        shadowStyle: {
          color: '#e5e5e5',
        },
      },
    },
    legend: {
      orient: 'vertical',
      x: 'left',
      show: true,
      data: ['日志条数', '请求数量', '服务器数量'],
    },
    grid: {
      left: 10,
      right: 10,
      bottom: 10,
      top: 10,
      containLabel: true,
    },
    xAxis: [
      {
        type: 'value',
        axisLine: {
          show: true,
          inside: false,
        },
        axisLabel: {
          show: true,
          inside: false,
          margin: 8,
        },
      },
    ],
    yAxis: {
      boundaryGap: true,
      axisLabel: {
        inside: false,
      },
      type: 'category',
      data: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
      axisTick: {
        alignWithLabel: true,
      },
    },
    dataSource: [
      {
        name: '直接访问',
        type: 'bar',
        barWidth: '60%',
        data: [10, 52, 200, 334, 390, 330, 220],
        stack: 'a',
      },
      {
        name: '请求数量',
        type: 'bar',
        barWidth: '60%',
        data: [100, 520, 20, 33, 39, 33, 22],
        stack: 'a',
      },
      {
        name: '服务器数量',
        type: 'bar',
        barWidth: '60%',
        data: [110, 152, 120, 300, 390, 330, 122],
        stack: 'a',
      },
      {
        name: 'IP数量',
        type: 'bar',
        barWidth: '60%',
        data: [130, 112, 160, 90, 100, 30, 122],
        stack: 'a',
      },
      {
        name: '日志level',
        type: 'bar',
        barWidth: '60%',
        data: [130, 112, 160, 90, 100, 30, 122],
        stack: 'a',
      },
    ],
  };

  return (
    <>
      <div>横向堆叠图</div>
      <BasicBar height={500} {...options} />
    </>
  );
}

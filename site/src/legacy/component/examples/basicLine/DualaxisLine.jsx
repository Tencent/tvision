import React from 'react';
import { BasicLine } from 'tvision-charts-component';

export default function DualaxisLine() {
  const options = {
    grid: { top: 16, left: 0, bottom: 10, right: 0 },
    xAxis: {
      data: ['0:00', '1:00', '2:00', '3:00', '4:00', '5:00', '6:00', '7:00', '8:00', '9:00', '10:00', '11:00', '12:00'],
      axisLabel: {},
      axisLine: {
        show: true,
        lineStyle: { color: '#f2f2f2', width: 1, type: 'solid' },
      },
      axisTick: { show: false },
    },
    yAxis: [
      {
        type: 'value',
        axisLine: {
          show: true,
          lineStyle: { color: '#f2f2f2', width: 1, type: 'solid' },
        },
        splitLine: {
          show: true,
          lineStyle: { color: '#f2f2f2', width: 1, type: 'solid' },
        },
        defaultData: ['0', '20', '40', '60', '80', '100'],
        axisLabel: {
          show: true,
          inside: false,
          margin: 8,
          formatter(value) {
            return `${value}%`;
          },
        },
        min: null,
        max: null,
      },
      {
        type: 'value',
        axisLine: {
          show: true,
          lineStyle: { color: '#f2f2f2', width: 1, type: 'solid' },
        },
        splitLine: {
          show: true,
          lineStyle: { color: '#f2f2f2', width: 1, type: 'solid' },
        },
        defaultData: ['0', '20', '40', '60', '80', '100'],
        axisLabel: {
          show: true,
          inside: false,
          margin: 8,
          formatter(value) {
            return `${value}MBytes`;
          },
        },
        min: null,
        max: null,
      },
    ],
    dataSource: [
      {
        name: 'CPU利用率',
        type: 'line',
        showType: ['line'], // 展示类型
        smooth: false,
        connectNulls: false,
        fullNulls: false,
        lineStyle: { normal: { width: '1' }, opacity: 0 },
        data: [99.72, 99.39, 85, 60, 77, 99.76, 80, 70, 80, 90, 95, 88],
        yAxisIndex: 0,
      },
      {
        name: '内存使用量',
        type: 'line',
        showType: ['line'], // 展示类型
        smooth: false,
        connectNulls: false,
        fullNulls: false,
        lineStyle: { normal: { width: '1' }, opacity: 0 },
        data: [360, 326, 200, 300, 400, 870, 300, 666, 500, 700, 800, 790],
        yAxisIndex: 1,
      },
    ],
  };

  return (
    <>
      <div>双轴折线图</div>
      <BasicLine height={500} {...options} />
    </>
  );
}

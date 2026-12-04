import React from 'react';
import { BasicLine } from 'tvision-charts-component';

export default function ScatterBarLine() {
  const options = {
    dataZoom: [{ start: 0 }, { type: 'inside' }],
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: ['0:00', '1:00', '2:00', '3:00', '4:00', '5:00', '6:00', '7:00', '8:00', '9:00', '10:00', '11:00', '12:00'],
    },
    yAxis: {
      axisLabel: { inside: false },
    },
    legend: {
      data: ['值'],
      right: 10,
      show: true,
      scroll: true,
    },
    dataSource: [
      {
        name: '容量(显示数据点)',
        type: 'line',
        showType: ['bar'],
        smooth: false,
        connectNulls: false,
        fullNulls: false,
        lineStyle: { normal: { width: '1' }, opacity: 0 },
        data: [10, 20, 60, 20, 90, 40, 50, 30, 60, 80, 95, 80],
        yAxisIndex: 0,
      },
      {
        name: '容量(显示数据点)',
        type: 'line',
        showType: ['scatter', 'line'],
        smooth: false,
        connectNulls: false,
        fullNulls: false,
        lineStyle: { normal: { width: '1' }, opacity: 0 },
        data: [20, 30, 80, 40, 120, 50, 60, 40, 80, 69, 110, 100],
        yAxisIndex: 0,
      },
    ],
  };

  return (
    <>
      <div>显示数据点，柱</div>
      <BasicLine height={500} {...options} />
    </>
  );
}

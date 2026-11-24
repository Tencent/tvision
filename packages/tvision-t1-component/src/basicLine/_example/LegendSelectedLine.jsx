import React from 'react';
import { BasicLine } from 'tvision-charts-component';

export default function LegendSelectedLine() {
  const options = {
    grid: { top: 15, left: 0, bottom: 10, right: 0 },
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
      show: false,
    },
    pointSelectedAnimation: true,
    dataSource: [
      {
        name: '容量-1',
        type: 'line',
        showType: ['line'],
        smooth: true,
        connectNulls: false,
        fullNulls: false,
        lineStyle: { normal: { width: '1' }, opacity: 0 },
        areaStyle: { opacity: 0.3 },
        data: [10, 10, 10, 10, 15, 10, 15, 10, 10, 10, 5, 10, 10],
        yAxisIndex: 0,
        stack: 'a',
      },
      {
        name: '容量-2',
        type: 'line',
        showType: ['line'],
        smooth: true,
        connectNulls: false,
        fullNulls: false,
        lineStyle: { normal: { width: '1' }, opacity: 0 },
        areaStyle: { opacity: 0.3 },
        data: [10, 10, 10, 10, 10, 10, 15, 10, 10, 10, 5, 10, 10],
        yAxisIndex: 0,
        stack: 'a',
      },
    ],
  };

  return (
    <>
      <div>选中某条线</div>
      <BasicLine height={500} {...options} />
    </>
  );
}

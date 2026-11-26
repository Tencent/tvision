import React from 'react';
import { BasicLine } from 'tvision-charts-component';

export default function StackAreaLine() {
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
        name: '容量-1',
        type: 'line',
        showType: ['line'],
        smooth: true,
        connectNulls: false,
        fullNulls: false,
        lineStyle: { normal: { width: '1' }, opacity: 0 },
        areaStyle: { opacity: 0.3 },
        data: [10, 20, 60, 20, 90, 40, 50, 30, 60, 80, 95, 80],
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
        data: [10, 20, 60, 20, 90, 40, 50, 30, 60, 80, 95, 80],
        yAxisIndex: 0,
        stack: 'a',
      },
    ],
  };

  return (
    <>
      <div>堆叠面积图</div>
      <BasicLine height={500} {...options} />
    </>
  );
}

import React from 'react';
import { BasicLine } from 'tvision-charts-component';

export default function BarLine() {
  const options = {
    dataZoom: [{ start: 0 }, { type: 'inside' }],
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: [
        '0:00',
        '0:30',
        '1:00',
        '1:30',
        '2:00',
        '2:30',
        '3:00',
        '3:30',
        '4:00',
        '4:30',
        '5:00',
        '5:30',
        '6:00',
        '6:30',
        '7:00',
        '7:30',
        '8:00',
        '8:30',
        '9:00',
        '9:30',
        '10:00',
        '10:30',
        '11:00',
        '11:30',
        '12:00',
        '12:30',
        '13:00',
        '13:30',
        '14:00',
        '14:30',
        '15:00',
        '15:30',
        '16:00',
        '16:30',
        '17:00',
        '17:30',
        '18:00',
        '18:30',
        '19:00',
        '19:30',
        '20:00',
        '20:30',
        '21:00',,
        '21:30',
        '22:00',
        '22:30',
        '23:00',
        '23:30',
      ],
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
        name: '容量(显示柱形图)',
        type: 'line',
        showType: ['bar', 'line'],
        smooth: false,
        connectNulls: false,
        fullNulls: false,
        lineStyle: { normal: { width: '1' }, opacity: 0 },
        data: [
          10, 20, 60, 20, 90, 40, 50, 30, 60, 80, 95, 80, 10, 50, 30, 98, 66, 33, 55, 10, 89, 80, 80, 40, 10, 20, 60,
          20, 90, 40, 50, 30, 60, 80, 95, 80, 10, 50, 30, 98, 66, 33, 55, 10, 89, 80, 80, 40,
        ],
        yAxisIndex: 0,
      },
    ],
  };

  return (
    <>
      <div>显示柱形图</div>
      <BasicLine height={500} {...options} />
    </>
  );
}

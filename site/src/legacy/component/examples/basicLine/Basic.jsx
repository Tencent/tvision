import React from 'react';
import { BasicLine } from 'tvision-charts-component';

export default function Basic() {
  const options = {
    xAxis: {
      data: ['0:00', '1:00', '2:00', '3:00', '4:00', '5:00', '6:00', '7:00', '8:00', '9:00', '10:00', '11:00', '12:00'],
    },
    yAxis: {
      axisLabel: { inside: false },
    },
    unit: ['%'],
    dataSource: [
      {
        name: '容量',
        type: 'line',
        smooth: false,
        data: [10, 20, 60, 20, 90, 40, 50, 30, 60, 80, 95, 80],
      },
    ],
  };

  return (
    <>
      <div>基础折线图</div>
      <BasicLine height={500} {...options} />
    </>
  );
}

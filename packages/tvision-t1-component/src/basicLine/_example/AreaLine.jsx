import React from 'react';
import { BasicLine } from 'tvision-charts-component';

export default function AreaLine() {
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
        data: [820, 932, 901, 934, 600, 500, 700, 900, 1330, 1320, 1200, 1300],
        type: 'line',
        stack: 'a',
        name: '值',
        smooth: false,
        areaStyle: {
          opacity: 0.3,
        },
      },
    ],
  };

  return (
    <>
      <div>基础面积图</div>
      <BasicLine height={500} {...options} />
    </>
  );
}

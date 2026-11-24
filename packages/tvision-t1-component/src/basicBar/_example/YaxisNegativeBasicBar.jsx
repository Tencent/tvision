import React from 'react';
import { BasicBar } from 'tvision-charts-component';

export default function YaxisNegativeBasicBar() {
  const options = {
    xAxis: {
      boundaryGap: true,
      axisLabel: { inside: false },
      type: 'category',
      data: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
      axisTick: {
        alignWithLabel: true,
      },
    },
    dataSource: [
      {
        name: '日志数量',
        type: 'bar',
        barWidth: '30%',
        data: [-80, 52, 200, 334, 390, 330, 220],
      },
    ],
  };

  return (
    <>
      <div>Y轴支持负值</div>
      <BasicBar height={500} {...options} />
    </>
  );
}

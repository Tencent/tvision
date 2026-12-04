import React from 'react';
import { BasicBar } from 'tvision-charts-component';

export default function Basic() {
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
        barMaxWidth: 30,
        data: [10, 52, 200, 334, 390, 330, 220],
      },
    ],
  };

  return (
    <>
      <div>基础柱状图</div>
      <BasicBar height={500} {...options} />
    </>
  );
}

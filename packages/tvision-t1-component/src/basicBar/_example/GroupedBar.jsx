import React from 'react';
import { BasicBar } from 'tvision-charts-component';

export default function GroupedBar() {
  const options = {
    xAxis: {
      boundaryGap: true,
      data: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    },
    dataSource: [
      {
        name: '昨日设备',
        type: 'bar',
        barWidth: '60%',
        data: [10, 52, 200, 534, 390, 330, 220],
      },
      {
        name: '较上周',
        type: 'bar',
        barWidth: '60%',
        data: [8, 56, 100, 334, 290, 380, 200],
      },
      {
        name: '较上月',
        type: 'bar',
        barWidth: '60%',
        data: [6, 62, 140, 434, 590, 430, 420],
      },
    ],
  };
  return (
    <>
      <div>分组柱状图</div>
      <BasicBar height={500} {...options} />
    </>
  );
}

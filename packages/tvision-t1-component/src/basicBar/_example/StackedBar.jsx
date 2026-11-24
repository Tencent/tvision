import React from 'react';
import { BasicBar } from 'tvision-charts-component';

export default function StackedBar() {
  const options = {
    xAxis: {
      data: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    },
    dataSource: [
      {
        name: '日志数量',
        type: 'bar',
        data: [
          3.399,
          18.199,
          1.199,
          0.9,
          18.6,
          2.6,
          3.899,
        ],
        stack: 'a',
      },
      {
        name: '请求数量',
        type: 'bar',
        data: [
          4.099,
          4.4,
          3.399,
          3.7,
          3.899,
          3.799,
          4.099,
        ],
        stack: 'a',
      },
    ],
  };
  return (
    <>
      <div>堆叠柱状图</div>
      <BasicBar height={500} {...options} />
    </>
  );
}

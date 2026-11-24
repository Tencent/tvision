import React from 'react';
import { BasicBar } from 'tvision-charts-component';

export default function XaxisLabelWrap() {
  const options = {
    xAxis: {
      type: 'category',
      boundaryGap: false,
      axisLabel: {
        autoHidden: false,
      },
      data: [
        '11-25\n20:20',
        '11-25\n20:40',
        '11-25\n21:00',
        '11-25\n21:20',
        '11-25\n21:40',
        '11-25\n22:00',
        '11-25\n22:20',
        '11-25\n22:40',
        '11-26\n09:20',
        '11-26\n09:40',
        '11-26\n10:00',
        '11-26\n10:20',
        '11-26\n10:40',
        '11-26\n11:00',
        '11-26\n11:20',
        '11-26\n11:40',
        '11-26\n12:00',
        '11-26\n12:20',
        '11-26\n12:40',
        '11-26\n14:40',
        '11-26\n15:00',
        '11-26\n15:20',
        '11-26\n15:40',
        '11-26\n16:00',
        '11-26\n16:20',
        '11-26\n16:40',
      ],
    },

    yAxis: {
      boundaryGap: true,
      axisLabel: {
        inside: false,
      },
      axisTick: {
        alignWithLabel: true,
      },
    },
    dataSource: [
      {
        name: '日志数量',
        type: 'bar',
        barWidth: '60%',
        data: [
          960, 557, 956, 944, 940, 970, 950, 260, 390, 560, 580, 510, 560, 560, 520, 560, 550, 550, 30, 3, 573, 554,
          547, 553, 524, 524,
        ],
      },
    ],
  };

  return (
    <>
      <div>X轴文本支持换行</div>
      <BasicBar height={500} {...options} />
    </>
  );
}

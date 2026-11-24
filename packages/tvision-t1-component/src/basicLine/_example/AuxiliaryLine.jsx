import React from 'react';
import { BasicLine } from 'tvision-charts-component';

export default function AuxiliaryLine() {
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
        name: '容量-辅助线(最大值和平均值显示出来)',
        type: 'line',
        showType: ['line'],
        smooth: false,
        connectNulls: false,
        fullNulls: false,
        lineStyle: { normal: { width: '1' }, opacity: 0 },
        data: [10, 20, 60, 20, 90, 40, 50, 30, 60, 80, 95, 80],
        yAxisIndex: 0,
      },
    ],

    markLine: {
      lineStyle: { normal: { width: 2, type: 'dashed', opacity: 0.5 } },
      data: [
        { type: 'max', name: '最大值', yAxisIndex: 0 },
        {
          // symbol: ['circle'],
          symbol: ['triangle'],
          yAxisIndex: 0,
          yAxis: 54.5,
          label: { position: 'middle', formatter: () => '54.5' },
        },
      ],
      precision: 3,
      label: {},
    },
  };

  return (
    <>
      <div>辅助线</div>
      <BasicLine height={500} {...options} />
    </>
  );
}

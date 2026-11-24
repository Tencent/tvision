import React from 'react';
import { BasicGauge } from 'tvision-charts-component';

export default function ThresholdGauge() {
  const options = {
    dataSource: [
      {
        name: 'CPU利用率',
        type: 'gauge',
        min: 0,
        max: 100,
        thresholds: [8],
        background: '#ebf4ff',
        axisLabel: { show: false, color: '#888' },
        axisLine: {
          show: true,
          lineStyle: { color: ['#78BD6D', '#F54E4E'] },
          width: '3%',
          gapWidth: '1%',
        },
        title: { show: true, color: '#888' },
        detail: { show: true, unit: '%' },
        data: [{ name: 'CPU利用率', value: 10 }],
      },
    ],
  };

  return (
    <>
      <div>带阈值仪表盘</div>
      <BasicGauge height={500} {...options} />
    </>
  );
}

import React, { useState } from 'react';
import { BasicGauge } from 'tvision-charts-component';


function getOption() {
  const option = {
    dataSource: [
      {
        name: 'CPU利用率',
        type: 'gauge',
        min: 0,
        max: 100,
        thresholds: [],
        background: '#ebf4ff',
        axisLabel: { show: false, color: '#888' },
        axisLine: {
          show: true,
          lineStyle: { color: ['#78BD6D'] },
          width: '3%',
          gapWidth: '1%',
        },
        title: { show: true, color: '#888' },
        detail: { show: true, unit: '%' },
        data: [{ name: 'CPU利用率', value: 10 }],
      },
    ],
  };

  return option;
}


export function GaugeDemo() {
  const [option] = useState(getOption());
  return <div>
    <BasicGauge height="400px" {...option} chartRef={(ref) => {
      (window as any).chartFlame = ref;
    }} />
  </div>;
}

import React, { useState } from 'react';
import { BasicFunnel } from 'tvision-charts-component';


function getOption() {
  const legend = {
    data: ['直接访问', '邮件营销', '联盟广告', '视频广告', '搜索引擎'],
  };
  const dataSource = [
    {
      name: '访问来源',
      type: 'funnel',
      min: 0,
      max: 100,
      width: '100%',
      minSize: '0%',
      maxSize: '100%',
      gap: 5,
      data: [
        { value: 60, name: '访问' },
        { value: 40, name: '咨询' },
        { value: 20, name: '订单' },
        { value: 80, name: '点击' },
        { value: 100, name: '展现' },
      ],
    },
  ];
  const option = {
    legend,
    dataSource,
  };

  return option;
}


export function FunnelDemo() {
  const [option] = useState(getOption());
  return <div>
    <BasicFunnel height="400px" {...option} chartRef={(ref) => {
      (window as any).chartFlame = ref;
    }} />
  </div>;
}

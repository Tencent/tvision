import React from 'react';
import { BasicHBar } from 'tvision-charts-component';

export default function Basic() {
  const yAxis = {
    type: 'category',
    data: [
      'ins-demo488',
      'ins-demo789',
      'ins-demo790',
      'ins-demo791',
      'ins-demo792',
      'ins-demo793',
      'ins-demo488-long-test',
    ],
    description: [
      'ins-demo788',
      'ins-demo853',
      'ins-demo888',
      'ins-demo022',
      'ins-demo056',
      'ins-demo090',
      'ins-demo488-long-test66',
    ],
  };
  const dataSource = [
    {
      name: '磁盘容量',
      type: 'HBar',
      stack: '总量',
      label: {
        show: true,
        position: 'insideRight',
      },
      data: [10, 23, 50, 10, 15, 30, 40],
      maxData: [59.01, 40.04, 59.04, 59.04, 59.04, 59.04, 59.04],
    },
  ];

  const grid = {
    left: 20,
    right: 20,
    bottom: 20,
    top: 20,
    containLabel: true,
  };

  return (
    <>
      <div>基础柱状图</div>
      <BasicHBar yAxis={yAxis} dataSource={dataSource} grid={grid} height={500}>
        默认
      </BasicHBar>
    </>
  );
}

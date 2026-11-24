import React from 'react';
import { BasicHBar } from 'tvision-charts-component';

export default function LabelRotate() {
  const xAxis = {
    axisLabel: { rotate: 60 },
    data: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
  };
  const dataSource = [
    {
      name: '日志数量',
      type: 'bar',
      barWidth: '60%',
      data: [10, 52, 200, 334, 390, 330, 220],
    },
  ];

  return (
    <>
      <div>x轴文字旋转的柱状图</div>
      <BasicHBar xAxis={xAxis} dataSource={dataSource} height={500}>
        默认
      </BasicHBar>
    </>
  );
}

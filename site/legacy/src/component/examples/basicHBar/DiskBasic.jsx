import React from 'react';
import { BasicHBar } from 'tvision-charts-component';

export default function DiskBasic() {
  const options = {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        // 坐标轴指示器，坐标轴触发有效
        type: 'shadow', // 默认为直线，可选为：'line' | 'shadow'
      },
    },
    grid: {
      left: 20,
      right: 20,
      bottom: 20,
      top: 100,
      containLabel: true,
    },
    xAxis: {
      type: 'value',
      unit: 'GB',
      formatter: (value) => {
        console.log(value);
        return value;
      },
    },
    yAxis: {
      type: 'category',
      description: [],
      data: ['ins-demo812', 'ins-demo813', 'ins-demo814'],
      axisLine: { show: true, lineStyle: { color: '#f2f2f2', width: 1, type: 'solid' } },
    },
    dataSource: [
      { name: 'CPU利用率1', names: ['c', 'd', 'e'], type: 'HBar', data: [3.766, 10, 20], maxData: [40, 50, 50] },
      { name: 'CPU利用率2', names: ['ins-demo652-CPU利用率'], type: 'HBar', data: [4.883], maxData: [30] },
      { name: 'CPU利用率3', names: ['a', 'b'], type: 'HBar', data: [3.11, 6.43], maxData: [20, 60] },
    ],
  };
  return (
    <>
      <div>磁盘分区图</div>
      <BasicHBar height={500} {...options} />
    </>
  );
}

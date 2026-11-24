import React from 'react';
import { BasicLine } from 'tvision-charts-component';

export default function StepLineArea() {
  const options = {
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    },
    interaction: {
      hover: true,
    },
    tooltip: {
      trigger: 'item',
      show: true,
      axisPointer: {
        // 坐标轴指示器，坐标轴触发有效
        type: 'line', // 默认为直线，可选为：'line' | 'shadow'
        shadowStyle: {
          color: '#e5e5e5',
        },
      },
      enterable: true,
      position(params) {
        const { chartDom, tooltip, point } = params;
        const chartPositionX = chartDom.getBoundingClientRect().left + document.documentElement.scrollLeft;
        const tipX = point[0] + chartPositionX - tooltip.clientWidth;
        return [tipX, '98%'];
      },
    },
    yAxis: [
      {
        type: 'value',
        axisLabel: { inside: false },
      },
      {
        type: 'value',
        axisLabel: { inside: false },
      },
    ],
    legend: {
      show: false,
    },
    dataSource: [
      {
        name: 'Step End',
        type: 'line',
        step: 'end',
        areaStyle: {},
        data: [0, 200, 250, 300, 350, 350],
      },
    ],
  };

  return (
    <>
      <div>渐变色阶梯折线图</div>
      <BasicLine height={500} {...options} />
    </>
  );
}

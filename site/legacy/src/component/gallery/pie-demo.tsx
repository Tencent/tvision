import React, { useState } from 'react';
import { BasicPie } from 'tvision-charts-component';


function getOption() {
  const series = [
    {
      name: '访问来源',
      type: 'pie',
      radius: ['30%', '50%'],
      label: {
        show: true,
        layout: 'outer',
        formatters: {
          normal(param) {
            return [
              // 换行
              [
                { text: param.seriesName, textStyle: { fontSize: '20px' }, color: 'blue'  },
                { text: `${param.percentValue * 100}%`, textStyle: { fontSize: '20px' }, color: 'green'  },
              ],
              [
                { text: '测试', textStyle: { fontSize: '15px' }, color: 'green'  },
              ],
            ];
          },
        },
      },
      labelLine: {
        normal: {
          show: true,
        },
      },
      data: [
        { value: 1, name: '直接访问' },
        { value: 14, name: '邮件营销' },
        { value: 501, name: '联盟广告' },
        { value: 1405, name: '视频广告' },
        { value: 181, name: '搜索引擎' },
      ],
      // 饼图按块划分时是否需要用线隔开，不需要注释即可
      itemStyle: {
        normal: {
          dividerWidth: 5,
        },
      },
    },
  ];
  const option = {
    tooltip: {
      trigger: 'item',
      formatter: '{a} <br/>{b}: {c} ({d}%)',
    },
    title: {
      text: '55660',
      show: true,
      subtext: '总量',
      right: 0,
      bottom: 0,
      x: 'center',
      y: 'center',
      textStyle: {
        fontSize: 20,
        color: 'red',
      },
      subtextStyle: {
        fontSize: 16,
        color: 'blue',
      },
    },
    legend: {
      orient: 'vertical',
      x: 'left',
      data: ['直接访问', '邮件营销', '联盟广告', '视频广告', '搜索引擎'],
    },
    dataSource: series,
  };


  return option;
}


export function PieDemo() {
  const [option] = useState(getOption());
  return <div>
    <BasicPie height="400px" {...option} chartRef={(ref) => {
      (window as any).chartPie = ref;
    }} />
  </div>;
}

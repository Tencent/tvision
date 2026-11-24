import React from 'react';
import { LiquidFillChart } from 'tvision-charts-component';

export default function Basic() {
  const options = {
    title: {
      text: '采集数据',
      show: true,
    },
    legend: {
      orient: 'vertical',
      x: 'left',
      data: ['直接访问', '邮件营销', '联盟广告', '视频广告', '搜索引擎'],
    },
    dataSource: [
      {
        name: '访问来源',
        type: 'liquidFill',
        radius: '40%',
        avoidLabelOverlap: false,
        label: {
          normal: {
            show: false,
            position: 'center',
          },
          emphasis: {
            show: true,
            textStyle: {
              fontSize: '30',
              fontWeight: 'bold',
            },
          },
          formatters: {
            normal(param) {
              return [
                {
                  text: `${param[0].value * 100}%`,
                  font: '35px',
                  color: 'black',
                }, // 换行
              ];
            },
          },
        },
        data: [{ value: 0.5 }, { value: 0.4 }],
      },
    ],
  };

  return (
    <>
      <div>基础水球图</div>
      <LiquidFillChart height={500} {...options} />
    </>
  );
}

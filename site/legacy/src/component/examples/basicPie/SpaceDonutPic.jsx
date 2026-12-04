import React from 'react';
import { BasicPie } from 'tvision-charts-component';

export default function SpaceDonutPic() {
  const options = {
    // tooltip: {
    //  trigger: 'item',
    //  formatter: "{a} <br/>{b}: {c} ({d}%)"
    // },
    title: {
      text: '甜甜圈图测试用例1',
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
        type: 'pie',
        radius: ['50%', '70%'],
        label: {
          show: false,
          layout: 'outer',
          formatters: {
            normal(param) {
              return [
                // 换行
                { text: param.seriesName, font: '12px', color: '#3398DB' },
              ];
            },
          },
        },
        labelLine: {
          normal: {
            show: false,
          },
        },
        itemStyle: { borderWidth: 3, borderColor: 'white' },
        data: [
          { value: 210, name: '直接访问' },
          { value: 140, name: '邮件营销' },
          { value: 501, name: '联盟广告' },
          { value: 1405, name: '视频广告' },
          { value: 181, name: '搜索引擎' },
        ],
      },
    ],
  };

  return (
    <>
      <div>带间隔甜甜圈图</div>
      <BasicPie height={500} {...options} />
    </>
  );
}

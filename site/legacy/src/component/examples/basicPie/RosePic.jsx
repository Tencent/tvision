import React from 'react';
import { BasicPie } from 'tvision-charts-component';

export default function RosePic() {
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
        radius: ['20%', '70%'],
        roseType: 'area',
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
        data: [
          { value: 110, name: '直接访问' },
          { value: 140, name: '邮件营销' },
          { value: 200, name: '联盟广告' },
          { value: 250, name: '视频广告' },
          { value: 300, name: '搜索引擎' },
        ],
        // 饼图按块划分时是否需要用线隔开，不需要注释即可
        itemStyle: {
          normal: {
            dividerWidth: 5,
          },
        },
      },
    ],
  };

  return (
    <>
      <div>通用玫瑰图</div>
      <BasicPie height={500} {...options} />
    </>
  );
}

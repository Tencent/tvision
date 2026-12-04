import React, { useRef } from 'react';
import { BasicFunnel } from 'tvision-charts-component';
import { Button } from '../../controls.jsx';

export default function SpaceFunnel() {
  const chartDom = useRef(null);
  const options = {
    tooltip: {
      trigger: 'item',
      formatter: items => `<div>漏斗图</div><div>${items[0].name}: ${items[0].value}%</div>  `,
    },
    title: {
      text: '漏斗图',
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
        type: 'funnel',
        min: 0,
        max: 100,
        minSize: '10%',
        maxSize: '60%',
        gap: -10,
        label: {
          show: true,
          position: 'inside',
        },
        labelLine: {
          length: 10,
          lineStyle: {
            width: 1,
            type: 'solid',
          },
        },
        itemStyle: {
          borderColor: '#fff',
          borderWidth: 1,
        },
        emphasis: {
          label: {
            fontSize: 20,
          },
        },
        data: [
          { value: 60, name: '访问' },
          { value: 40, name: '咨询' },
          { value: 20, name: '订单' },
          { value: 80, name: '点击' },
          { value: 100, name: '展现' },
        ],
      },
    ],
    chartRef: (chart) => {
      chartDom.current = chart;
    },
  };

  return (
    <>
      <div style={{ textAlign: 'center' }}>
        <Button style={{ marginRight: 5 }} title="顶部放大" onClick={() => {}}>
          顶部放大
        </Button>
        <Button style={{ marginRight: 5 }} title="顶部缩小" onClick={() => {}}>
          顶部缩小
        </Button>
        <Button style={{ marginRight: 5 }} title="底部放大" onClick={() => {}}>
          底部放大
        </Button>
        <Button title="底部缩小" onClick={() => {}}>
          底部缩小
        </Button>
      </div>
      <BasicFunnel height={500} {...options} />
    </>
  );
}

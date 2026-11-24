import React from 'react';
import { BasicBar } from 'tvision-charts-component';

export default function FixedWidthBar() {
  const options = {
    color: ['#3398DB'],
    dataZoom: [{ start: 0 }, { type: 'inside' }],
    tooltip: {
      trigger: 'axis',
      show: true,
      axisPointer: {
        // 坐标轴指示器，坐标轴触发有效
        type: 'shadow', // 默认为直线，可选为：'line' | 'shadow'
        shadowStyle: {
          color: '#e5e5e5',
        },
        clickStyle: {
          color: '#CED1F8',
        },
      },
      formatter(params) {
        const tar = params[1];
        return `${tar.axisValueLabel}<br/>${tar.seriesName} : ${tar.value}`;
      },
      itemSelect: true,
    },
    legend: {
      orient: 'vertical',
      show: false,
    },
    grid: { left: 0, right: 20, bottom: 0, top: 0, containLabel: false },
    yAxis: {
      boundaryGap: true,
      axisLabel: {
        inside: false,
        show: false,
        formatter() {
          // debugger
          return '';
        },
      },
      type: 'category',
      data: [
        '总耗时',
        '函数1',
        '函数2',
        '函数3',
        '函数3',
        '函数5',
        '函数6',
        '函数7',
        '函数8',
        '函数9',
        '函数10',
        '函数11',
        '函数12',
        '函数13',
        '函数14',
        '函数15',
        '函数16',
        '函数17',
        '函数18',
        '函数19',
        '函数20',
      ],
      axisTick: {
        alignWithLabel: true,
      },
      inverse: true,
    },
    xAxis: [
      {
        type: 'value',
        axisLine: { show: true, inside: false }, // 轴
        position: 'top',
        // 精度调节
        axisLabel: {
          show: true,
          inside: false,
          margin: 8,
          position: 'left',
          formatter(params) {
            // debugger
            return `${params}ms`;
          },
        },
        // 坐标轴所在的容器
        containerDomId: 'axisDomId',
      },
    ],
    dataSource: [
      {
        name: '辅助',
        type: 'bar',
        stack: 'a',
        barWidth: '60%',
        // showBackground: true,
        // backgroundStyle: {
        //     color: 'rgba(180, 180, 180, 0.2)'
        // },
        itemStyle: {
          barBorderColor: '#ffff',
          color: 'rgba(0,0,0,0)',
        },
        emphasis: {
          itemStyle: {
            barBorderColor: 'rgba(0,0,0,0)',
            color: 'rgba(0,0,0,0)',
          },
        },
        data: [0, 1700, 1400, 1200, 300, 200, 0, 400, 500, 300, 100, 200, 300, 600, 400, 600, 700, 800, 200, 500, 500],
        // data: [0]
      },
      {
        name: '耗时',
        type: 'bar',
        stack: 'a',
        barWidth: '60%',
        showBackground: true,
        // backgroundStyle: {
        //     color: 'rgba(180, 180, 180, 0.2)',
        //     interval: true,
        // },
        itemStyle: {
          barBorderColor: '#ffff',
          // color支持“字符串”和“数组”两种类型
          color: [
            'rgba(82, 157, 255, 0.9)',
            'rgba(120, 189, 109, 0.9)',
            'rgba(99, 205, 214, 0.9)',
            'rgba(114, 105, 240, 0.9)',
            'rgba(55, 191, 134, 0.9)',
            'rgba(255, 127, 71, 0.9)',
            'rgba(245, 78, 78, 0.9)',
            'rgba(164, 99, 214, 0.9)',
            'rgba( 219, 75, 142, 0.9)',
          ],
        },
        data: [
          2900, 1200, 30, 200, 900, 100, 200, 500, 200, 600, 400, 8000, 300, 500, 300, 100, 150, 500, 300, 100, 1000,
        ],
      },
    ],
  };

  return (
    <>
      <div>鸟瞰图模式</div>
      <BasicBar height={250} {...options} />
    </>
  );
}

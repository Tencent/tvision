import React from 'react';
import { BasicBar } from 'tvision-charts-component';

export default function VerticalWaterfallBar() {
  const options = {
    // color: ['#3398DB'],
    tooltip: {
      trigger: 'axis',
      show: true,
      itemSelect: true,
      axisPointer: {
        // 坐标轴指示器，坐标轴触发有效
        type: 'shadow', // 默认为直线，可选为：'line' | 'shadow'
        shadowStyle: {
          color: '#e5e5e5',
        },
      },
      formatter(params) {
        const tar = params[1];
        // debugger
        return `${tar.axisValueLabel}<br/>${tar.seriesName} : ${tar.value}`;
      },
    },
    legend: {
      orient: 'vertical',
      align: 'left',
      show: false,
    },
    grid: { left: 0, right: 20, bottom: 10, top: 0, containLabel: false },
    xAxis: {
      boundaryGap: true,
      axisLabel: {
        inside: false,
        show: true,
        //     formatter: function (params) {
        //     var tar = params[1];
        //     // debugger
        //     return '';
        // }
      },
      type: 'category',
      data: ['总耗时', '函数1', '函数2', '函数3', '函数3', '函数5', '函数6'],
      axisTick: {
        alignWithLabel: true,
      },
      // inverse: false,
    },
    yAxis: [
      {
        type: 'value',
        axisLine: { show: true, inside: false }, // 轴
        position: 'top',
        // 精度调节
        axisLabel: {
          show: true,
          inside: false,
          margin: 8,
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
        barWidth: '30%',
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
        data: [0, 1700, 1400, 1200, 300, 200, 0],
      },
      {
        name: '耗时',
        type: 'bar',
        stack: 'a',
        barWidth: '30%',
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
          // color: 'rgba(82, 157, 255, 0.9)',
        },
        data: [2900, 1200, 3, 200, 900, 100, 200],
      },
    ],
  };

  return (
    <>
      <div>竖直的瀑布流图</div>
      <BasicBar height={500} {...options} />
    </>
  );
}

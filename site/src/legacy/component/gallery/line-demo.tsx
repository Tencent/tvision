import React, { useState } from 'react';
import { BasicLine } from 'tvision-charts-component';


function getOption() {
  const line = 1;
  const point = 120;
  const mock = [];
  for (let i = 0; i < line; i++) {
    const line = {
      xAxis: [],
      data: [],
      name: 'ins-demo674',
    };
    for (let j = 0; j < point; j++) {
      line.xAxis.push(j);
      // if(j=== 278){
      //     line.data.push(29 + 20);
      // }else{
      line.data.push(20 + Math.random() * 20);
      // }

      line.name = `ins-demo674-${i}`;
    }
    // for (let j = 0; j < 3; j++) {
    //     line.xAxis.push(1587959414 + j * 60);
    //     line.data.push(null);
    //     line.name = `ins-demo674-${i}`;
    // }
    mock.push(line);
  }
  let axisData = [];
  const seriesData = [];
  mock.forEach((lineData, index) => {
    if (index === 0) {
      axisData = lineData.xAxis;
    }
    seriesData.push({
      data: lineData.data,
      type: 'line',
      smooth: true,

      name: lineData.name,
      // sampling: true,
      lineStyle: {
        normal: { width: 2, type: 'dotted' },
        // type: 'dotted'
      },
      // itemStyles: [ null,  { color: 'blue', lineWidth: 4},  { color: 'red', lineWidth: 4}],
      itemStyles: {
        1: { color: 'blue', lineWidth: 4 },
        2: { color: 'red', lineWidth: 1, type: 'dotted' },
        32: { color: 'yellow', lineWidth: 1, type: 'dash' },
      },
      yAxisIndex: index % 2,
    });
  });

  const option = {
    // 是否使用离线canvas，默认是使用离线canvas
    // useOfflineCanvas:false,
    // theme: 'dark',
    pointSelectedAnimation: true,
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: axisData,
      axisLabel: {
        autoHidden: false,
        formatter: value => `${value}s`,
        priorityFilter: val => val % 5 === 0,
      },
      splitLine: {
        show: true,
        lineStyle: {
          color: '#E5E5E5',
          width: 1,
          type: 'solid',
        },
      },
    },
    interaction: {
      hover: true,
    },
    tooltip: {
      trigger: 'axis',
      show: true,
      axisPointer: {            // 坐标轴指示器，坐标轴触发有效
        type: 'cross',        // 默认为直线，可选为：'line' | 'shadow'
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
    // color: ['#8B3A62', '#7D9EC0', '#fff0aa'],
    dataZoom: [{ start: 0 }, { type: 'inside', show: true, showResetBtn: true, resetText: '重置', enable: true }],
    yAxis: [{
      type: 'value',
      axisLabel: {
        inside: false,
        formatter: value => `${value}M`,
      },
    }, {
      type: 'value',
      axisLabel: { inside: false },
    }],
    // legend: { data: ['降雨量', '湿度'] },
    legend: {
      show: false,
      // formatter: function(name) {
      //     return "test"
      // }
    },
    // color: ['#ff00ff'],
    series: seriesData,
    dataSource: seriesData,
  };

  return option;
}


export function LineDemo() {
  const [option] = useState(getOption());
  return <div>
    <BasicLine height="400px" {...option} chartRef={(ref) => {
      console.log(ref);
    }} />
  </div>;
}

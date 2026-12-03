import React, { useState } from 'react';
import { BasicTreeMap } from 'tvision-charts-component';


function getOption() {
  const option = {
    // tooltip: {
    //     trigger: 'axis',
    //     axisPointer: {            // 坐标轴指示器，坐标轴触发有效
    //         type: 'shadow'        // 默认为直线，可选为：'line' | 'shadow'
    //     }
    // },
    grid: {
      left: 20,
      right: 20,
      bottom: 20,
      top: 20,
      containLabel: true,
    },
    // xAxis: {
    //     type: 'value',
    //     unit:'GB',
    //     formatter: (value) => {
    //         console.log(value)
    //         return value;
    //     }
    // },
    // yAxis: {
    //     "type":"category","description":[],
    //     "data":["ins-demo813", "ins-demo814"],
    //     "axisLine":{"show":true,"lineStyle":{"color":"#f2f2f2","width":1,"type":"solid"}}
    // },
    dataSource: [
      {
        type: 'treemap',
        data: [
          { name: '分类 1', value: 560 },
          { name: '分类 2', value: 500 },
          { name: '分类 3', value: 150 },
          { name: '分类 4', value: 140 },
          { name: '分类 5', value: 115 },
          { name: '分类 6', value: 95 },
          { name: '分类 7', value: 90 },
          { name: '分类 8', value: 75 },
          { name: '分类 9', value: 98 },
          { name: '分类 10', value: 60 },
          { name: '分类 11', value: 45 },
          { name: '分类 12', value: 40 },
          { name: '分类 13', value: 40 },
          { name: '分类 14', value: 35 },
          { name: '分类 15', value: 40 },
          { name: '分类 16', value: 40 },
          { name: '分类 17', value: 40 },
          { name: '分类 18', value: 30 },
          { name: '分类 19', value: 28 },
          {
            name: '分类 20',
            children: [
              { name: '分类20-1', value: 16 },
              {
                name: '分类20-2',
                children: [
                  { name: '分类20-2-1', value: 16 },
                  { name: '分类20-2-2', value: 19 },
                  { name: '分类20-2-3', value: 30 },
                  { name: '分类20-2-4', value: 49 },
                ],
              },
              { name: '分类20-3', value: 30 },
              { name: '分类20-4', value: 49 },
            ],
          },
          {
            name: '分类 21',
            children: [
              { name: '分类21-1', value: 26 },
              { name: '分类21-2', value: 49 },
              { name: '分类21-3', value: 60 },
              {
                name: '分类21-4',
                children: [
                  { name: '分类21-4-1', value: 16 },
                  { name: '分类21-4-2', value: 19 },
                  { name: '分类21-4-3', value: 30 },
                ],
              },
            ],
          },
        ],
      },
    ],
  };
  return option;
}


export function TreeMapDemo() {
  const [option] = useState(getOption());
  return <div>
    <BasicTreeMap height="400px" {...option} chartRef={(ref) => {
      (window as any).chartTreeMap = ref;
    }} />
  </div>;
}

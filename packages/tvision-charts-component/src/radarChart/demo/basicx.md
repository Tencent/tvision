---
order: 1
title: 雷达图
---

雷达图反映多个维度的达成情况

````jsx
import { RadarChart } from 'tvision-charts-component';

    const title = {
      text: '基础雷达图'
    };
    const legend= {
      data: ['预算分配（Allocated Budget）', '实际开销（Actual Spending）']
    };
    const radar = {
      shape: 'circle',
      name: {
        textStyle: {
          color: '#fff',
          backgroundColor: '#999',
          borderRadius: 3,
          padding: [3, 5]
        }
      },
      splitLine: {
        show: true,
        lineStyle: {
          width: 2
        }
      },
      axisLine: {
        show: true,
        lineStyle: {
          width: 1
        }
      },
      splitArea: {
        show: true
      },
      indicator: [
        { name: '销售（sales）', max: 6500 },
        { name: '管理（Administration）', max: 16000 },
        { name: '信息技术（Information Technology）', max: 30000 },
        { name: '客服（Customer Support）', max: 38000 },
        { name: '研发（Development）', max: 52000 },
        { name: '市场（Marketing）', max: 25000 }
      ]
    };
    const dataSource = [{
      name: '预算 vs 开销（Budget vs spending）',
      type: 'radar',
      // areaStyle: {normal: {}},
      data: [
        {
          value: [4300, 10000, 28000, 35000, 50000, 19000],
          name: '预算分配（Allocated Budget）',
          areaStyle: {
            color: 'red'
          }
        },
        {
          value: [5000, 14000, 28000, 31000, 42000, 21000],
          name: '实际开销（Actual Spending）',
          lineStyle: {
            width: 4
          }
        }
      ]
    }];
ReactDOM.render(
  <div>
    <RadarChart
        title = {title}
        legend = {legend}
        radar = {radar}
        dataSource={dataSource}
        height={'800px'}>
    </RadarChart>
  </div>
, mountNode);
````
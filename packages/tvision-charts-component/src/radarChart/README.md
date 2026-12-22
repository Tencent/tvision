# RadarChart 雷达图

用雷达图比较多组数据在不同维度上的表现。通过 `radar.indicator` 定义维度，按相同顺序填写每组指标值。

[查看组件属性摘要](./index.md)

## 基础用法

```jsx
import React from 'react';
import { RadarChart } from 'tvision-charts-component';

export default function RadarChartExample() {
  const dataSource = [
    { type: 'radar', data: [{ name: '产品 A', value: [85, 72, 90, 68] }] },
  ];

  return (
    <RadarChart
      height={320}
      legend={{ show: false }}
      radar={{
        radius: '60%',
        indicator: [
          { name: '性能', max: 100 },
          { name: '易用性', max: 100 },
          { name: '稳定性', max: 100 },
          { name: '扩展性', max: 100 },
        ],
      }}
      dataSource={dataSource}
    />
  );
}
```

## 示例源码

- [基础雷达图](../../../../site/legacy/src/component/examples/radarChart/CommonRadarChart.jsx)
- [带背景雷达图](../../../../site/legacy/src/component/examples/radarChart/FilledRadarChart.jsx)

## 组件属性

[Interface: RadarProps](./index.tsx)

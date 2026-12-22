# BasicHeatMap 热力图

用颜色深浅比较各时间段的指标值。在 `heatMap` 系列中传入数值数组，并配置对应的坐标轴标签。

## 基础用法

```jsx
import React from 'react';
import { BasicHeatMap } from 'tvision-charts-component';

export default function BasicHeatMapExample() {
  const dataSource = [
    { name: 'CPU 使用率', type: 'heatMap', data: [12, 25, 48, 36, 70, 88, 52, 23] },
  ];

  return (
    <BasicHeatMap
      height={320}
      xAxis={{ data: ['09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00'] }}
      yAxis={[{ type: 'value', defaultData: ['0', '20', '40', '60', '80', '100'] }]}
      dataSource={dataSource}
    />
  );
}
```

## 示例源码

- [基础热力图](../../../../site/legacy/src/component/examples/basicHeatMap/Basic.jsx)
- [定制桶的数量和圆角](../../../../site/legacy/src/component/examples/basicHeatMap/CustomRoundHeatMap.jsx)

## 组件属性

[Interface: HeatMapProps](./index.tsx)

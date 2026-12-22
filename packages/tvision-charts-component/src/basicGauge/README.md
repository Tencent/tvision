# BasicGauge 仪表盘

用仪表盘显示单个指标在给定范围内的位置。在 `gauge` 系列设置 `min` 和 `max`，通过 `data` 中的 `value` 指定当前值。

## 基础用法

```jsx
import React from 'react';
import { BasicGauge } from 'tvision-charts-component';

export default function BasicGaugeExample() {
  const dataSource = [
    {
      name: 'CPU 使用率',
      type: 'gauge',
      min: 0,
      max: 100,
      detail: { show: true, unit: '%' },
      data: [{ name: 'CPU 使用率', value: 68 }],
    },
  ];

  return <BasicGauge height={320} dataSource={dataSource} />;
}
```

## 示例源码

- [基础仪表盘](../../../../site/legacy/src/component/examples/basicGauge/Basic.jsx)
- [带阈值仪表盘](../../../../site/legacy/src/component/examples/basicGauge/ThresholdGauge.jsx)
- [带刻度仪表盘](../../../../site/legacy/src/component/examples/basicGauge/ScaleGauge.jsx)

## 组件属性

[Interface: GaugeProps](./index.tsx)

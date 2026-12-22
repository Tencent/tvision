# LiquidFillChart 水球图

用水位高度表示占比。将比例放在 `liquidFill` 系列的 `data` 数组中，例如 `[{ value: 0.5 }]` 表示 50%。

[查看组件属性摘要](./index.md)

## 基础用法

```jsx
import React from 'react';
import { LiquidFillChart } from 'tvision-charts-component';

export default function LiquidFillChartExample() {
  const dataSource = [{ name: '完成率', type: 'liquidFill', data: [{ value: 0.65 }] }];

  return <LiquidFillChart height={320} dataSource={dataSource} />;
}
```

## 示例源码

- [基础水球图](../../../../site/legacy/src/component/examples/liquidFillChart/Basic.jsx)
- [阈值水球图](../../../../site/legacy/src/component/examples/liquidFillChart/Basicx.jsx)

## 组件属性

[Interface: LiquidFillProps](./index.tsx)

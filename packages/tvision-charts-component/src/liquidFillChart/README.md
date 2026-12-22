# LiquidFillChart 水球图

用水位高度表示占比。将比例放在 `liquidFill` 系列的 `data` 数组中，例如 `[{ value: 0.5 }]` 表示 50%。

## 基础用法

```jsx
import React from 'react';
import { LiquidFillChart } from 'tvision-charts-component';

export default function LiquidFillChartExample() {
  const dataSource = [{ name: '完成率', type: 'liquidFill', data: [{ value: 0.65 }] }];

  return <LiquidFillChart height={320} dataSource={dataSource} />;
}
```

## 组件属性

[常用属性](./index.md) · [完整类型定义](./index.tsx)

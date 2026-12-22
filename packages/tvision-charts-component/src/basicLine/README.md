# BasicLine 折线图

用折线展示指标随时间变化的趋势。将时间标签放在 `xAxis.data`，在 `dataSource` 中为每条线提供一个 `line` 系列。

[查看组件属性摘要](./index.md)

## 基础用法

```jsx
import React from 'react';
import { BasicLine } from 'tvision-charts-component';

export default function BasicLineExample() {
  const dataSource = [{ name: '访问量', type: 'line', data: [120, 200, 150, 230, 180] }];

  return (
    <BasicLine
      height={320}
      xAxis={{ data: ['周一', '周二', '周三', '周四', '周五'] }}
      dataSource={dataSource}
    />
  );
}
```

## 组件属性

[Interface: BasicLineProps](./index.tsx)

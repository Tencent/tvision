# BasicFlame 火焰图

用火焰图定位耗时较长的调用路径。将根节点传给 `flame` 系列的 `data`，用 `children` 描述嵌套调用，用 `value` 表示采样值。

[查看组件属性摘要](./index.md)

## 基础用法

```jsx
import React from 'react';
import { BasicFlame } from 'tvision-charts-component';

export default function BasicFlameExample() {
  const dataSource = [
    {
      type: 'flame',
      data: {
        name: 'main',
        value: 100,
        children: [
          { name: 'loadData', value: 35 },
          { name: 'render', value: 65 },
        ],
      },
    },
  ];

  return <BasicFlame height={320} dataSource={dataSource} />;
}
```

## 组件属性

[Interface: FlameProps](./index.tsx)

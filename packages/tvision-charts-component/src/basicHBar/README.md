# BasicHBar 基础条状图

用水平条比较各类别的数值，每个类别对应一个系列。用 `yAxis.data` 指定类别，使用 `HBar` 系列的 `data` 和 `maxData` 分别表示当前值和容量。

[查看组件属性摘要](./index.md)

## 基础用法

```jsx
import React from 'react';
import { BasicHBar } from 'tvision-charts-component';

export default function BasicHBarExample() {
  const dataSource = [
    { name: '一组', type: 'HBar', data: [72], maxData: [100] },
    { name: '二组', type: 'HBar', data: [48], maxData: [100] },
    { name: '三组', type: 'HBar', data: [85], maxData: [100] },
  ];

  return (
    <BasicHBar
      height={320}
      theme="default"
      xAxis={{ type: 'value' }}
      yAxis={{ type: 'category', data: ['一组', '二组', '三组'] }}
      dataSource={dataSource}
    />
  );
}
```

## 示例源码

- [基础条状图](../../../../site/legacy/src/component/examples/basicHBar/Basic.jsx)
- [旋转 X 轴标签](../../../../site/legacy/src/component/examples/basicHBar/LabelRotate.jsx)

## 组件属性

[Interface: BarProps](./index.tsx)

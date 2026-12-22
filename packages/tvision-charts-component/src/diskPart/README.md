# BasicHBar 磁盘分区图

磁盘分区图是 `BasicHBar` 的一种用法。用 `yAxis.data` 列出实例，用各分区的 `data` 和 `maxData` 表示已用空间和总容量。

## 基础用法

```jsx
import React from 'react';
import { BasicHBar } from 'tvision-charts-component';

export default function BasicHBarExample() {
  const dataSource = [
    { name: '服务器 A', type: 'HBar', names: ['系统盘', '数据盘'], data: [28, 90], maxData: [50, 150] },
    { name: '服务器 B', type: 'HBar', names: ['系统盘'], data: [42], maxData: [80] },
  ];

  return (
    <BasicHBar
      height={320}
      theme="default"
      xAxis={{ type: 'value', unit: 'GB' }}
      yAxis={{ type: 'category', data: ['服务器 A', '服务器 B'] }}
      dataSource={dataSource}
    />
  );
}
```

## 示例源码

- [单个磁盘分区图](../../../../site/legacy/src/component/examples/diskPart/SingleDiskPart.jsx)
- [多个磁盘分区图](../../../../site/legacy/src/component/examples/diskPart/MultipleDiskPart.jsx)

## 组件属性

[Interface: BarProps](../basicHBar/index.tsx)

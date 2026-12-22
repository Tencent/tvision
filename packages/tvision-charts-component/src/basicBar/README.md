# BasicBar 基础柱状图

用垂直柱比较不同类别的数值。将类别放在 `xAxis.data`，每组柱子的数值按相同顺序放在 `dataSource` 对应系列的 `data` 中。

[查看组件属性摘要](./index.md)

## 基础用法

```jsx
import React from 'react';
import { BasicBar } from 'tvision-charts-component';

export default function BasicBarExample() {
  const dataSource = [{ name: '销量', type: 'bar', data: [32, 48, 26] }];

  return (
    <BasicBar
      height={320}
      xAxis={{ type: 'category', data: ['键盘', '鼠标', '耳机'] }}
      dataSource={dataSource}
    />
  );
}
```

## 组件属性

[Interface: BasicBarProps](./index.tsx)

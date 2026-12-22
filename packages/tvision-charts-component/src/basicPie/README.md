# BasicPie 基础饼图

用扇区大小表示各分类的占比。为 `pie` 系列的每个数据项提供分类名 `name` 和数值 `value`。

[查看组件属性摘要](./index.md)

## 基础用法

```jsx
import React from 'react';
import { BasicPie } from 'tvision-charts-component';

export default function BasicPieExample() {
  const dataSource = [
    {
      name: '访问来源',
      type: 'pie',
      data: [
        { name: '搜索', value: 55 },
        { name: '直接访问', value: 30 },
        { name: '推荐', value: 15 },
      ],
    },
  ];

  return <BasicPie height={320} dataSource={dataSource} />;
}
```

## 示例源码

- [基础饼图](../../../../site/legacy/src/component/examples/basicPie/Basic.jsx)
- [带间隔饼图](../../../../site/legacy/src/component/examples/basicPie/SpacePic.jsx)
- [甜甜圈图](../../../../site/legacy/src/component/examples/basicPie/DonutPic.jsx)
- [带间隔甜甜圈图](../../../../site/legacy/src/component/examples/basicPie/SpaceDonutPic.jsx)
- [带标签饼图](../../../../site/legacy/src/component/examples/basicPie/LabelPic.jsx)
- [通用玫瑰图](../../../../site/legacy/src/component/examples/basicPie/RosePic.jsx)

## 组件属性

[Interface: PieProps](./index.tsx)

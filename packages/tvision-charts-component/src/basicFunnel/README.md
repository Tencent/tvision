# BasicFunnel 漏斗图

用漏斗图比较各阶段的转化情况。为 `funnel` 系列的每个数据项提供阶段名 `name` 和数值 `value`。

[查看组件属性摘要](./index.md)

## 基础用法

```jsx
import React from 'react';
import { BasicFunnel } from 'tvision-charts-component';

export default function BasicFunnelExample() {
  const dataSource = [
    {
      name: '下单转化',
      type: 'funnel',
      data: [
        { name: '访问', value: 100 },
        { name: '加入购物车', value: 60 },
        { name: '支付', value: 32 },
      ],
    },
  ];

  return <BasicFunnel height={320} dataSource={dataSource} />;
}
```

## 示例源码

- [基础漏斗图](../../../../site/legacy/src/component/examples/basicFunnel/Basic.jsx)
- [带间隙漏斗图](../../../../site/legacy/src/component/examples/basicFunnel/SpaceFunnel.jsx)

## 组件属性

[Interface: FunnelProps](./index.tsx)

# BasicSankey 桑基图

用桑基图展示流量在节点之间的分配。将节点放在 `sankey` 系列的 `data` 中，用 `links` 描述流向和流量。

[查看组件属性摘要](./index.md)

## 基础用法

```jsx
import React from 'react';
import { BasicSankey } from 'tvision-charts-component';

export default function BasicSankeyExample() {
  const dataSource = [
    {
      type: 'sankey',
      data: [{ name: '访问' }, { name: '注册' }, { name: '离开' }],
      links: [
        { source: '访问', target: '注册', value: 60 },
        { source: '访问', target: '离开', value: 40 },
      ],
    },
  ];

  return <BasicSankey height={320} dataSource={dataSource} />;
}
```

## 示例源码

- [桑基图](../../../../site/legacy/src/component/examples/basicSankey/Basic.jsx)

## 组件属性

[Interface: SankeyProps](./index.tsx)

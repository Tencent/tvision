# BasicTopo 拓扑图

用拓扑图展示节点之间的连接。在 `chartRef` 回调中通过 `chart.network.add` 添加节点和连线，再调用 `chart.network.layout` 排列节点。

[查看组件属性摘要](./index.md)

## 基础用法

```jsx
import React from 'react';
import { BasicTopo } from 'tvision-charts-component';

export default function BasicTopoExample() {
  function drawNetwork(chart) {
    chart.network.add([
      { group: 'nodes', data: { id: 'web', name: '前端' }, position: { x: 80, y: 100 } },
      { group: 'nodes', data: { id: 'api', name: '接口服务' }, position: { x: 260, y: 100 } },
      { group: 'edges', data: { id: 'request', source: 'web', target: 'api' } },
    ]);
    chart.network.layout('dagre', { rankDir: 'LR' });
  }

  return <BasicTopo height={320} chartRef={drawNetwork} />;
}
```

## 组件属性

[Interface: TopoProps](./index.tsx)

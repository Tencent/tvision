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

## 示例源码

- [基础拓扑图](../../../../site/legacy/src/component/examples/basicTopo/Basic.jsx)
- [显示链路标签](../../../../site/legacy/src/component/examples/basicTopo/LinkLabel.jsx)
- [不展示图标](../../../../site/legacy/src/component/examples/basicTopo/NoIconTopo.jsx)
- [支持子网](../../../../site/legacy/src/component/examples/basicTopo/GroupTopo.jsx)
- [支持聚合链路](../../../../site/legacy/src/component/examples/basicTopo/GroupLinkTopo.jsx)
- [折线总线型链路](../../../../site/legacy/src/component/examples/basicTopo/VisioLinkTopo.jsx)
- [性能测试](../../../../site/legacy/src/component/examples/basicTopo/PerformanceTest.jsx)

## 组件属性

[Interface: TopoProps](./index.tsx)

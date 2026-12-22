# BasicTopo 拓扑图

用拓扑图展示节点之间的连接。在 `chartRef` 回调中通过 `chart.network.add` 添加节点和连线，再调用 `chart.network.layout` 排列节点。

[查看组件属性摘要](./index.md)

## 使用示例

```jsx
import { BasicTopo } from 'tvision-charts-component';
```

### 基础拓扑图

[Example: 基础拓扑图](../../../../site/legacy/src/component/examples/basicTopo/Basic.jsx)

### 链路展示 label

[Example: 链路展示 label](../../../../site/legacy/src/component/examples/basicTopo/LinkLabel.jsx)

### 不展示图标

[Example: 不展示图标](../../../../site/legacy/src/component/examples/basicTopo/NoIconTopo.jsx)

### 支持子网

[Example: 支持子网](../../../../site/legacy/src/component/examples/basicTopo/GroupTopo.jsx)

### 支持聚合链路

[Example: 支持聚合链路](../../../../site/legacy/src/component/examples/basicTopo/GroupLinkTopo.jsx)

### 折线总线型链路

[Example: 折线(总线型)链路](../../../../site/legacy/src/component/examples/basicTopo/VisioLinkTopo.jsx)

### 性能测试

[Example: 性能测试](../../../../site/legacy/src/component/examples/basicTopo/PerformanceTest.jsx)

## 组件属性

[Interface: TopoProps](./index.tsx)

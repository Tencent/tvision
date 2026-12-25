---
category: Charts
title: BasicTopo
subtitle: 基础拓扑图
cols: 1
type: 拓扑图
author: kevinchangm,luyaohe
---

用拓扑图展示节点之间的连接。在 `chartRef` 回调中通过 `chart.network.add` 添加节点和连线，再调用 `chart.network.layout` 排列节点。

[查看使用示例](./README.md)

## 常用属性

| 属性 | 类型 | 必填 | 用途 |
| --- | --- | --- | --- |
| `height` | `number \| string` | 是 | 容器高度 |
| `dataSource` | `Data[]` | 否 | 图表系列数据 |
| `grid` | `GridOptions` | 否 | 绘图区的位置和边距 |
| `hooks` | `object` | 否 | 自定义绘制、选中效果和位置变化回调 |
| `tooltip` | `ToolTipOptions` | 否 | 提示框配置 |

完整属性见 [TopoProps](./index.tsx)。

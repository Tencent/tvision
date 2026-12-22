---
category: Charts
title: BasicSankey
subtitle: 基础桑基图
type: 桑基图
author: sparkle777
---

用桑基图展示流量在节点之间的分配。将节点放在 `sankey` 系列的 `data` 中，用 `links` 描述流向和流量。

[查看使用示例](./README.md)

## 常用属性

| 属性 | 类型 | 必填 | 用途 |
| --- | --- | --- | --- |
| `height` | `number \| string` | 是 | 容器高度 |
| `dataSource` | `Data[]` | 是 | 图表系列数据 |
| `grid` | `GridOptions` | 否 | 绘图区的位置和边距 |
| `tooltip` | `ToolTipOptions` | 否 | 提示框配置 |

完整属性见 [SankeyProps](./index.tsx)。

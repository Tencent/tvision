---
category: Charts
title: BasicFunnel
subtitle: 基础漏斗图
type: 漏斗图
author: sparkle777
---

用漏斗图比较各阶段的转化情况。为 `funnel` 系列的每个数据项提供阶段名 `name` 和数值 `value`。

[查看使用示例](./README.md)

## 常用属性

| 属性 | 类型 | 必填 | 用途 |
| --- | --- | --- | --- |
| `height` | `number \| string` | 是 | 容器高度 |
| `dataSource` | `Data[]` | 是 | 图表系列数据 |
| `grid` | `GridOptions` | 否 | 绘图区的位置和边距 |
| `tooltip` | `ToolTipOptions` | 否 | 提示框配置 |

完整属性见 [FunnelProps](./index.tsx)。

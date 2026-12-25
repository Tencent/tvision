---
category: Charts
title: LiquidFillChart
subtitle: 水球图
cols: 1
type: 比例图
author: kevinchangm,luyaohe
---

用水位高度表示占比。将比例放在 `liquidFill` 系列的 `data` 数组中，例如 `[{ value: 0.5 }]` 表示 50%。

[查看使用示例](./README.md)

## 常用属性

| 属性 | 类型 | 必填 | 用途 |
| --- | --- | --- | --- |
| `height` | `number \| string` | 是 | 容器高度 |
| `dataSource` | `Data[]` | 是 | 图表系列数据 |
| `title` | `object` | 否 | 标题文字与显示设置 |
| `legend` | `LegendOptions` | 否 | 图例配置 |
| `color` | `string[]` | 否 | 系列调色板 |
| `grid` | `GridOptions` | 否 | 绘图区的位置和边距 |
| `tooltip` | `ToolTipOptions` | 否 | 提示框配置 |

完整属性见 [LiquidFillProps](./index.tsx)。

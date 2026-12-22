---
category: Charts
title: BasicBar
subtitle: 基础柱状图
cols: 1
type: 柱状图
author: kevinchangm,luyaohe
---

用垂直柱比较不同类别的数值。将类别放在 `xAxis.data`，每组柱子的数值按相同顺序放在 `dataSource` 对应系列的 `data` 中。

[查看使用示例](./README.md)

## 常用属性

| 属性 | 类型 | 必填 | 用途 |
| --- | --- | --- | --- |
| `height` | `number \| string` | 是 | 容器高度 |
| `dataSource` | `Data[]` | 是 | 图表系列数据 |
| `title` | `object` | 否 | 标题文字与显示设置 |
| `legend` | `LegendOptions` | 否 | 图例配置 |
| `xAxis` | `AxisOptions` | 否 | 横轴配置 |
| `yAxis` | `AxisOptions` | 否 | 纵轴配置 |
| `unit` | `string \| string[]` | 否 | 数值单位 |
| `color` | `string[]` | 否 | 系列调色板 |
| `grid` | `GridOptions` | 否 | 绘图区的位置和边距 |
| `dataZoom` | ` any[]` | 否 | 数据缩放配置 |
| `tooltip` | `ToolTipOptions` | 否 | 提示框配置 |

完整属性见 [BasicBarProps](./index.tsx)。

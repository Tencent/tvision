---
category: Charts
title: BasicLine
subtitle: 基础折线图
cols: 1
type: 折线图
author: kevinchangm,luyaohe
---

用折线展示指标随时间变化的趋势。将时间标签放在 `xAxis.data`，在 `dataSource` 中为每条线提供一个 `line` 系列。

[查看使用示例](./README.md)

## 常用属性

| 属性 | 类型 | 必填 | 用途 |
| --- | --- | --- | --- |
| `height` | `number \| string` | 是 | 容器高度 |
| `dataSource` | `Data[]` | 是 | 图表系列数据 |
| `title` | `object` | 否 | 标题文字与显示设置 |
| `legend` | `LegendOptions` | 否 | 图例配置 |
| `xAxis` | `AxisOptions` | 否 | 横轴配置 |
| `yAxis` | `AxisOptions \| AxisOptions[]` | 否 | 纵轴配置 |
| `unit` | `string \| string[]` | 否 | 数值单位 |
| `color` | `string[]` | 否 | 系列调色板 |
| `grid` | `GridOptions` | 否 | 绘图区的位置和边距 |
| `dataZoom` | ` any[]` | 否 | 数据缩放配置 |
| `tooltip` | `ToolTipOptions` | 否 | 提示框配置 |

完整属性见 [BasicLineProps](./index.tsx)。

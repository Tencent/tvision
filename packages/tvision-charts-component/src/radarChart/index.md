---
category: Charts
title: RadarChart
subtitle: 雷达图
cols: 1
type: 雷达图
author: kevinchangm,luyaohe
---

用雷达图比较多组数据在不同维度上的表现。通过 `radar.indicator` 定义维度，按相同顺序填写每组指标值。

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
| `radar` | `RadarOptions` | 否 | 通过 indicator 定义雷达图维度 |
| `tooltip` | `ToolTipOptions` | 否 | 提示框配置 |

完整属性见 [RadarProps](./index.tsx)。

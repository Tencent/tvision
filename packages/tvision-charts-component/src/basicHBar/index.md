---
category: Charts
title: BasicHBar
subtitle: 基础条状图
cols: 1
type: 柱状图
author: kevinchangm,luyaohe
---

用水平条比较各类别的数值。用 `yAxis.data` 指定类别，使用 `HBar` 系列的 `data` 和 `maxData` 分别表示当前值和容量。

[查看使用示例](./README.md)

## 常用属性

| 属性 | 类型 | 必填 | 用途 |
| --- | --- | --- | --- |
| `height` | `number \| string` | 是 | 容器高度 |
| `dataSource` | `any[]` | 否 | 图表系列数据 |
| `title` | `any` | 否 | 标题文字与显示设置 |
| `legend` | `any` | 否 | 图例配置 |
| `xAxis` | `any` | 否 | 横轴配置 |
| `yAxis` | `any` | 否 | 纵轴配置 |
| `unit` | `string \| string[]` | 否 | 数值单位 |
| `color` | `string[]` | 否 | 系列调色板 |
| `grid` | `any` | 否 | 绘图区的位置和边距 |
| `tooltip` | `any` | 否 | 提示框配置 |
| `theme` | `string` | 是 | 图表主题 |

完整属性见 [BarProps](./index.tsx)。

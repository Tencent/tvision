---
category: Charts
title: BasicPie
subtitle: 基础饼图
cols: 1
type: 饼图
author: kevinchangm,luyaohe
---

用扇区大小表示各分类的占比。为 `pie` 系列的每个数据项提供分类名 `name` 和数值 `value`。

[查看使用示例](./README.md)

## 常用属性

| 属性 | 类型 | 必填 | 用途 |
| --- | --- | --- | --- |
| `height` | `number \| string` | 是 | 容器高度 |
| `dataSource` | `Data[]` | 是 | 图表系列数据 |
| `title` | `object` | 否 | 标题文字与显示设置 |
| `legend` | `LegendOptions` | 否 | 图例配置 |
| `unit` | `string \| string[]` | 否 | 数值单位 |
| `color` | `string[]` | 否 | 系列调色板 |
| `grid` | `GridOptions` | 否 | 绘图区的位置和边距 |
| `tooltip` | `ToolTipOptions` | 否 | 提示框配置 |

完整属性见 [PieProps](./index.tsx)。

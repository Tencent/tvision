---
category: Charts
title: BasicFlame
subtitle: 火焰图
cols: 1
type: 火焰图
author: qiuruolin
---

用火焰图定位耗时较长的调用路径。将根节点传给 `flame` 系列的 `data`，用 `children` 描述嵌套调用，用 `value` 表示采样值。

[查看使用示例](./README.md)

## 常用属性

| 属性 | 类型 | 必填 | 用途 |
| --- | --- | --- | --- |
| `height` | `number \| string` | 是 | 容器高度 |
| `dataSource` | `Data[]` | 是 | 图表系列数据 |
| `title` | `object` | 否 | 标题文字与显示设置 |
| `color` | `string[]` | 否 | 系列调色板 |
| `grid` | `GridOptions` | 否 | 绘图区的位置和边距 |
| `tooltip` | `ToolTipOptions` | 否 | 提示框配置 |

完整属性见 [FlameProps](./index.tsx)。

---
category: Charts
title: Wordcloud
subtitle: 词云
cols: 1
type: 词云
author: qiuruolin
---

用字号突出权重较高的关键词。在 `wordcloud` 系列中用 `name` 指定词语，用 `value` 指定权重。

[查看使用示例](./README.md)

## 常用属性

| 属性 | 类型 | 必填 | 用途 |
| --- | --- | --- | --- |
| `height` | `number \| string` | 是 | 容器高度 |
| `dataSource` | `Data[]` | 是 | 图表系列数据 |
| `title` | `object` | 否 | 标题文字与显示设置 |
| `color` | `string[]` | 否 | 系列调色板 |
| `tooltip` | `ToolTipOptions` | 否 | 提示框配置 |

完整属性见 [WordcloudProps](./index.tsx)。

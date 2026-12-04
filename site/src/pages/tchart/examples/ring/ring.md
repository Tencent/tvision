---
title: 环图
description: 一种在饼图基础上将中心区域挖空呈现环状的统计图表。相比于饼图，它中间空余的部分可以用来显示一些额外信息。
isComponent: true
toc: true
---


### 基础环形图

最常见的环图类型，适用于表现部分分类在总体中的所占比例，或对比不同类别的占比差异。

{{ basic-ring }}


### 有分隔线环形图

与基础环图用法一致，仅为视觉样式不同。

{{ ring-with-gap }}


### 带文本的环图

空心区域显示文本信息的环图，文本信息常用于展示图表标题。

{{ ring-with-central-text }}


### 带数值的环图

空心区域显示数值信息的环图，数值信息可用于展示数据总量或某一部分分量。

{{ ring-with-central-figure }}


### 数据密集场景环图

用于类别极多、单个类别数据极小的环图。通过合并小数据项并在tooltip中进行展示，增强环图的可读性。

{{ large-scale-ring }}

### 相关链接
- [API 文档](/tchart/docs/option/series-ring)
- [设计资源](/source)


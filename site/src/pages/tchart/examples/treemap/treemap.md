---
title: 矩形树图
description: 一种用嵌套矩形的面积来表示层级数据占比情况的图表，适合展示多层级数据的分布与对比。
isComponent: true
toc: true
---


### 基础矩形树图

单层结构的矩形树图，每个矩形代表一个数据项，面积与数值成正比，用于比较同一层级各项的占比情况。

{{ basic-treemap }}

### 嵌套矩形树图

带有多层 `children` 的矩形树图，父级区域由子项汇总而成，同一父级的子项使用相近的颜色，便于观察层级的构成关系。

{{ nested-treemap }}

### 相关链接
- [API 文档](/tchart/docs/option/series-treemap)
- [设计资源](/source)

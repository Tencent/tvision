---
title: 柱状图
description: 一种使用垂直矩形的高度来表示数值大小的统计图表，用于比较不同类别或分组之间的数值大小。
isComponent: true
toc: true
---


### 基础柱状图

基础柱状图适用于比较只有一个分类变量的一组数据。

{{ basic-column }}


### 分组柱状图

分组柱状图并排显示多组分类数据，常用于比较包含相同类别的多个分组的数据。

{{ group-column }}


### 堆叠柱状图

堆叠柱状图由一系列分类堆叠的柱形构成，适用于比较不同类别间的数据总量，并显示每个类别内部的各部分数据占比。

{{ stacked-column }}


### 百分比堆叠柱状图

百分比堆叠柱状图是一种特殊的堆叠柱状图，将堆叠柱状图大类别下各细分类别的占比进行归一化，适用于观察每个类别内部的各部分的占比关系，及其变化趋势。

{{ percentage-stacked-column }}


### y轴支持负值的柱状图

y轴数据可支持显示负值

{{ column-with-negative }}


### 固定宽度的柱状图

柱宽可支持配置固定宽度

{{ fixed-width-column }}


### 自定义单个柱子的颜色

可自定义柱子的颜色，常用于突出需重点关注的数据。

{{ custom-color-column }}

### 相关链接
- [API 文档](/tchart/docs/option/series-bar)
- [设计资源](/source)


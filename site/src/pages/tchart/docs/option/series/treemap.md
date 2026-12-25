---
title: Treemap 矩形树图
isApi: true
---

## series_treemap.type

• **type**: `'treemap'`

图表类型

___

## series_treemap.name

• `可选` **name**: `string`

系列名称，用于提示框的展示

___

## series_treemap.data

• **data**: `Object`[]

矩形树图的数据，支持通过 `children` 配置多层级结构。父级区域的大小由其所有子项的数值汇总得到。

___

### series_treemap.data.name

• **name**: `string`

数据项名称，显示在矩形中央

___

### series_treemap.data.value

• **value**: `number`

数据项数值，矩形面积与该值成正比。配置了 `children` 的父级数据项无需填写

___

### series_treemap.data.children

• `可选` **children**: `Object`[]

子级数据项，结构与其父级相同

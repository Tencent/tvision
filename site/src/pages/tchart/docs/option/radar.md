---
title: Radar 雷达图坐标系组件
isApi: true
---

雷达图配置

## radar.areaStyle

• `可选` **areaStyle**: `Object`

雷达图数据图形的填充样式

___

### radar.areaStyle.opacity

• `可选` **opacity**: `number`

雷达图数据图形的填充透明度

___

## radar.axisLine

• `可选` **axisLine**: `Object`

雷达图坐标轴轴线

___

### radar.axisLine.show

• `可选` **show**: `boolean`

是否显示雷达图坐标轴轴线

**`默认值`**

`true`

___

### radar.axisLine.lineStyle

• `可选` **lineStyle**: `Object`

雷达图坐标轴轴线样式

___


### radar.axisLine.lineStyle.color

• `可选` **color**: `string`

雷达图坐标轴轴线的颜色

___

### radar.axisLine.lineStyle.opacity

• `可选` **opacity**: `number`

雷达图坐标轴轴线的透明度

___

### radar.axisLine.lineStyle.type

• `可选` **type**: ``"solid"`` \| ``"dashed"`` \| ``"dotted"``

雷达图坐标轴轴线的类型

___

### radar.axisLine.lineStyle.width

• `可选` **width**: `number`

雷达图坐标轴轴线的宽度

___

## radar.indicator

• **indicator**: `Object`[]

雷达图指示器配置。

用于设置雷达图中不同的数据维度。

用户可以通过 `radar.indicator` 来自定义指示器的相关属性，包括指示器的名称、最大值。

___

### radar.indicator.max

• **max**: `number`

雷达图维度最大值。

___

### radar.indicator.name

• **name**: `string`

雷达图维度名称。

___

## radar.lineStyle

• `可选` **lineStyle**: `Object`

雷达图线性数据图形的样式

___

### radar.lineStyle.color

• `可选` **color**: `string`

雷达图线性数据图形的颜色

___

### radar.lineStyle.opacity

• `可选` **opacity**: `number`

雷达图线性数据图形的透明度

___

### radar.lineStyle.type

• `可选` **type**: ``"solid"`` \| ``"dashed"`` \| ``"dotted"``

雷达图线性数据图形的类型

___

### radar.lineStyle.width

• `可选` **width**: `number`

雷达图线性数据图形的宽度

___

## radar.name

• `可选` **name**: `Object`

雷达图指示器名称标签的样式配置。

___

### radar.name.color

• `可选` **color**: `string`

雷达图指示器名称标签文字颜色

___

### radar.name.fontFamily

• `可选` **fontFamily**: `string`

雷达图指示器名称标签文字字体

___

### radar.name.fontSize

• `可选` **fontSize**: `string` \| `number`

雷达图指示器名称标签文字字号

___

### radar.name.fontStyle

• `可选` **fontStyle**: `string`

雷达图指示器名称标签文字样式

___

### radar.name.fontWeight

• `可选` **fontWeight**: `string`

雷达图指示器名称标签文字字重

___

## radar.nameGap

• `可选` **nameGap**: `number`

雷达图维度名称和坐标轴间距

**`默认值`**

`8`

___

## radar.radius

• `可选` **radius**: `string`

雷达图图表的半径大小。
暂仅支持百分比字符串。

**`默认值`**

`'64%'`

___

## radar.shape

• `可选` **shape**: `string`

雷达图坐标系形状。
可选：
- `circle`，圆形坐标系
- 其他值为多边形

___

## radar.splitArea

• `可选` **splitArea**: `Object`

雷达图坐标系分隔区域。
用于呈现斑马纹的效果。

___

### radar.splitArea.show

• `可选` **show**: `boolean`

是否显示雷达图坐标系分隔区域.

**`默认值`**

`true`

___

### radar.splitArea.areaStyle

• `可选` **show**: `Object`

雷达图坐标系分隔区域样式.

___

#### radar.splitArea.areaStyle.color

• `可选` **color**: `string`[]

雷达图坐标系分隔区域颜色数组。

___

## radar.splitLine

• `可选` **splitLine**: `Object`

雷达图坐标系分隔线。
连接两个轴线，在轴间区域中的分隔线。

___

### radar.splitLine.show

• `可选` **show**: `boolean`

是否显示雷达图坐标系分隔线.

**`默认值`**

`true`

___

### radar.splitArea.lineStyle

• `可选` **show**: `Object`

雷达图坐标系分隔线样式.

___

#### radar.splitArea.lineStyle.color

• `可选` **color**: `string`

雷达图坐标系分隔线的颜色

___

#### radar.splitArea.lineStyle.opacity

• `可选` **opacity**: `number`

雷达图坐标系分隔线的透明度

___

#### radar.splitArea.lineStyle.type

• `可选` **type**: ``"solid"`` \| ``"dashed"`` \| ``"dotted"``

雷达图坐标系分隔线的类型

___

#### radar.splitArea.lineStyle.width

• `可选` **width**: `number`

雷达图坐标系分隔线的宽度

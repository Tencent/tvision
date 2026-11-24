---
title: XAxis X坐标轴
isApi: true
---


## xAxis.axisLabel

• `可选` **axisLabel**: `Object`


坐标轴标签设置

### xAxis.axisLabel.color

• `可选` **color**: `string`

文字颜色

___

### xAxis.axisLabel.fontFamily

• `可选` **fontFamily**: `string`

文字字体

___

### xAxis.axisLabel.fontSize

• `可选` **fontSize**: `string` \| `number`

文字字号

___

### xAxis.axisLabel.fontStyle

• `可选` **fontStyle**: `string`

文字样式

___

### xAxis.axisLabel.fontWeight

• `可选` **fontWeight**: `string`

文字字重

___

### xAxis.axisLabel.inside

• `可选` **inside**: `boolean`

坐标轴标签是否展示在象限grid内，默认为否，展示在外面

**`默认值`**

`false`

___

### xAxis.axisLabel.margin

• `可选` **margin**: `number`

坐标轴标签与轴线的间距

**`默认值`**

`8`

___

### xAxis.axisLabel.show

• `可选` **show**: `boolean`

是否显示坐标轴标签

**`默认值`**

`true`

___

## xAxis.axisLine

• `可选` **axisLine**: `Object`

坐标轴轴线设置

___

### xAxis.axisLine.lineStyle

• `可选` **lineStyle**: `Object`

坐标轴轴线线条配置

___

### xAxis.axisLine.lineStyle.color

• `可选` **color**: `string`

线的颜色

___

### xAxis.axisLine.lineStyle.opacity

• `可选` **opacity**: `number`

线的透明度

___

### xAxis.axisLine.lineStyle.type

• `可选` **type**: ``"solid"`` \| ``"dashed"`` \| ``"dotted"``

线条样式类型

___

### xAxis.axisLine.lineStyle.width

• `可选` **width**: `number`

线的宽度

___

### xAxis.axisLine.show

• `可选` **show**: `boolean`

是否显示坐标轴轴线。

___

**`默认值`**

x轴默认为`true`，y轴默认为`false`。

___

## xAxis.axisTick

• `可选` **axisTick**: `Object`

坐标轴刻度设置

___

### xAxis.axisTick.inside

• `可选` **inside**: `boolean`

坐标轴刻度是否展示在象限内，默认为否，展示在外面。

**`默认值`**

`false`

___

### xAxis.axisTick.length

• `可选` **length**: `number`

坐标轴刻度长度。

**`默认值`**

`4`

___

### xAxis.axisTick.lineStyle

• `可选` **lineStyle**: `Object`

坐标轴刻度线条配置

___

### xAxis.axisTick.lineStyle.color

• `可选` **color**: `string`

线的颜色

___

### xAxis.axisTick.lineStyle.opacity

• `可选` **opacity**: `number`

线的透明度

___

### xAxis.axisTick.lineStyle.type

• `可选` **type**: ``"solid"`` \| ``"dashed"`` \| ``"dotted"``

线条样式类型

___

### xAxis.axisTick.lineStyle.width

• `可选` **width**: `number`

线的宽度

___

### xAxis.axisTick.show

• `可选` **show**: `boolean`

是否显示坐标轴刻度。

**`默认值`**

`true`

___

## xAxis.boundaryGap

• `可选` **boundaryGap**: `boolean`

坐标轴两边留白策略。`true`标识两边留白，以折线图为例，此时折线两端不会触碰到象限边缘

**`默认值`**

`true`

___

## xAxis.data

• `可选` **data**: `string`[]

坐标轴类目数据配置。
只能在类目轴（即配置 `type: 'category'`）中使用。

比如：
图表 xAxis 配置如下：
```js
xAxis = {
   type: 'category',
   data: ['周一', '周二', '周三', '周四', '周五'],
   // ...
}
```
此时 data 的内容就会在 x 轴作为轴标签展示

___

## xAxis.inverse

• `可选` **inverse**: `boolean`

是否反转坐标轴。

**`默认值`**

`false`

___

## xAxis.show

• `可选` **show**: `boolean`

是否显示坐标轴。

**`默认值`**

`true`

___

## xAxis.splitLine

• `可选` **splitLine**: `Object`

坐标轴在象限grid区域内的分隔线。

___

### xAxis.splitLine.lineStyle

• `可选` **lineStyle**: `Object`

坐标轴分隔线线条配置

### xAxis.splitLine.color

• `可选` **color**: `string`

线的颜色

___

### xAxis.splitLine.opacity

• `可选` **opacity**: `number`

线的透明度

___

### xAxis.splitLine.type

• `可选` **type**: ``"solid"`` \| ``"dashed"`` \| ``"dotted"``

线的类型

___

### xAxis.splitLine.width

• `可选` **width**: `number`

线的宽度

___

### xAxis.splitLine.show

• `可选` **show**: `boolean`

是否显示坐标轴分隔线。

**`默认值`**

x轴默认为`false`，y轴默认为`true`

___

## xAxis.splitNumber

• `可选` **splitNumber**: `number`

坐标轴的分割段数

___

## xAxis.title

• `可选` **title**: `AxisTitle`

坐标轴标题


___

### xAxis.title.text

• `可选` **text**: `string`

坐标轴标题文本。


___

### xAxis.title.position

• `可选` **position**: ``"default"`` \| ``"bottom"`` \| ``"start"`` \| ``"middle"`` \| ``"end"``

坐标轴标题的位置。

**`默认值`**

`'end'`


___

### xAxis.title.textStyle

• `可选` **textStyle**: `Object`

坐标轴标题样式。

| 属性名 | 类型 | 描述 |
| :------ | :------ | :------ |
| `align` | `'left'` \| `'middle'` \| `'right'` | 文本对齐方向 |
| `color` | `string` | 文字颜色 |
| `fontStyle` | `string` | 文字样式 |
| `fontWeight` | `string` | 文字字重 |
| `fontFamily` | `string` | 文字字体 |
| `fontSize` | `string` | `number` | 文字字号 |

___

### xAxis.title.gap

• `可选` **gap**: `number`

坐标轴标题与轴线之间的距离。

**`默认值`**

`12`


___

### xAxis.title.rotate

• `可选` **rotate**: `number`

坐标轴标题旋转角度。

**`默认值`**

`0`


___

## xAxis.type

• **type**: ``"value"`` \| ``"category"``

坐标轴类型：
- 'category' 类目轴，通常显示分组或分类信息。通常是横轴，用于沿着横向方向分隔数据类别，每个项目通常对应一个矩形或点，矩形或点之间的距离是一致的，表示类别之间的区分。
- 'value' 数值轴，适用于表示数据的大小和变化程度。通常是纵轴，用于沿着纵向方向显示数量的大小或变化趋势。

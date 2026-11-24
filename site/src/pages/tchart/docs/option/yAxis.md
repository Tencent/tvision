---
title: YAxis Y坐标轴
isApi: true
---

## yAxis.axisLabel

• `可选` **axisLabel**: `Object`


坐标轴标签设置

### yAxis.axisLabel.color

• `可选` **color**: `string`

文字颜色

___

### yAxis.axisLabel.fontFamily

• `可选` **fontFamily**: `string`

文字字体

___

### yAxis.axisLabel.fontSize

• `可选` **fontSize**: `string` \| `number`

文字字号

___

### yAxis.axisLabel.fontStyle

• `可选` **fontStyle**: `string`

文字样式

___

### yAxis.axisLabel.fontWeight

• `可选` **fontWeight**: `string`

文字字重

___

### yAxis.axisLabel.inside

• `可选` **inside**: `boolean`

坐标轴标签是否展示在象限grid内，默认为否，展示在外面

**`默认值`**

`false`

___

### yAxis.axisLabel.margin

• `可选` **margin**: `number`

坐标轴标签与轴线的间距

**`默认值`**

`8`

___

### yAxis.axisLabel.show

• `可选` **show**: `boolean`

是否显示坐标轴标签

**`默认值`**

`true`

___

## yAxis.axisLine

• `可选` **axisLine**: `Object`

坐标轴轴线设置

### yAxis.axisLine.lineStyle

• `可选` **lineStyle**: `Object`

坐标轴轴线线条配置

#### yAxis.axisLine.lineStyle.color

• `可选` **color**: `string`

线的颜色

___

#### yAxis.axisLine.lineStyle.opacity

• `可选` **opacity**: `number`

线的透明度

___

#### yAxis.axisLine.lineStyle.type

• `可选` **type**: ``"solid"`` \| ``"dashed"`` \| ``"dotted"``

线条样式类型

___

#### yAxis.axisLine.lineStyle.width

• `可选` **width**: `number`

线的宽度

___

### yAxis.axisLine.show

• `可选` **show**: `boolean`

是否显示坐标轴轴线。

**`默认值`**

x轴默认为`true`，y轴默认为`false`。

___

## yAxis.axisTick

• `可选` **axisTick**: `Object`

坐标轴刻度设置

### yAxis.axisTick.inside

• `可选` **inside**: `boolean`

坐标轴刻度是否展示在象限内，默认为否，展示在外面。

**`默认值`**

`false`

___

### yAxis.axisTick.length

• `可选` **length**: `number`

坐标轴刻度长度。

**`默认值`**

`4`

___

### yAxis.axisTick.lineStyle

• `可选` **lineStyle**: `Object`

坐标轴刻度线条配置

#### yAxis.axisTick.lineStyle.color

• `可选` **color**: `string`

线的颜色

___

#### yAxis.axisTick.lineStyle.opacity

• `可选` **opacity**: `number`

线的透明度

___

#### yAxis.axisTick.lineStyle.type

• `可选` **type**: ``"solid"`` \| ``"dashed"`` \| ``"dotted"``

线条样式类型

___

#### yAxis.axisTick.lineStyle.width

• `可选` **width**: `number`

线的宽度

___

### yAxis.axisTick.show

• `可选` **show**: `boolean`

是否显示坐标轴刻度。

**`默认值`**

`true`

___

## yAxis.boundaryGap

• `可选` **boundaryGap**: `boolean`

坐标轴两边留白策略。`true`标识两边留白，以折线图为例，此时折线两端不会触碰到象限边缘

**`默认值`**

`true`

___

## yAxis.data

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

## yAxis.inverse

• `可选` **inverse**: `boolean`

是否反转坐标轴。

**`默认值`**

`false`

___

## yAxis.show

• `可选` **show**: `boolean`

是否显示坐标轴。

**`默认值`**

`true`

___

## yAxis.splitLine

• `可选` **splitLine**: `Object`

坐标轴在象限grid区域内的分隔线。

### yAxis.splitLine.lineStyle

• `可选` **lineStyle**: `Object`

坐标轴分隔线线条配置

### yAxis.splitLine.color

• `可选` **color**: `string`

线的颜色

___

### yAxis.splitLine.opacity

• `可选` **opacity**: `number`

线的透明度

___

### yAxis.splitLine.type

• `可选` **type**: ``"solid"`` \| ``"dashed"`` \| ``"dotted"``

线的类型

___

### yAxis.splitLine.width

• `可选` **width**: `number`

线的宽度

___

### yAxis.splitLine.show

• `可选` **show**: `boolean`

是否显示坐标轴分隔线。

**`默认值`**

x轴默认为`false`，y轴默认为`true`

___

## yAxis.splitNumber

• `可选` **splitNumber**: `number`

坐标轴的分割段数

___

## yAxis.threshold

• `可选` **threshold**: `Object`

阈值设置。仅用于折线图。
通过配置阈值上限和下限，将图表分为两个区域：阈值范围内和范围外，不同区域的折线会有不同的颜色展示。
当折线处于阈值范围外时，它们将显著突出。


___

<!-- ### 属性

| 属性名 | 类型 | 描述 |
| :------ | :------ | :------ |
| `backgroundColor?` | `string` | 阈值范围区域的背景色 |
| `lowerBoundValue?` | `number`[] | 阈值下限值，数量和顺序对齐x轴数据 |
| `upperBoundValue?` | `number`[] | 阈值上限值，数量和顺序对齐x轴数据 | -->

### yAxis.threshold.backgroundColor

• `可选` **backgroundColor**: `string`

阈值范围区域的背景色


___

### yAxis.threshold.upperBoundValue

• `可选` **upperBoundValue**: `number[]`

阈值上限值，数量和顺序对齐x轴数据


___

### yAxis.threshold.lowerBoundValue

• `可选` **lowerBoundValue**: `number[]`

阈值下限值，数量和顺序对齐x轴数据


___

## yAxis.title

• `可选` **title**: `AxisTitle`

坐标轴标题


___

### yAxis.title.text

• `可选` **text**: `string`

坐标轴标题文本。


___

### yAxis.title.position

• `可选` **position**: ``"default"`` \| ``"bottom"`` \| ``"start"`` \| ``"middle"`` \| ``"end"``

坐标轴标题的位置。

**`默认值`**

`'end'`


___

### yAxis.title.textStyle

• `可选` **textStyle**: `Object`

坐标轴标题样式。

#### 属性

| 属性名 | 类型 | 描述 |
| :------ | :------ | :------ |
| `align` | `'left'` \| `'middle'` \| `'right'` | 文本对齐方向 |
| `color` | `string` | 文字颜色 |
| `fontStyle` | `string` | 文字样式 |
| `fontWeight` | `string` | 文字字重 |
| `fontFamily` | `string` | 文字字体 |
| `fontSize` | `string` | `number` | 文字字号 |

___

### yAxis.title.gap

• `可选` **gap**: `number`

坐标轴标题与轴线之间的距离。

**`默认值`**

`12`


___

### yAxis.title.rotate

• `可选` **rotate**: `number`

坐标轴标题旋转角度。

**`默认值`**

`0`


___

## yAxis.type

• **type**: ``"value"`` \| ``"category"``

坐标轴类型：
- 'category' 类目轴，通常显示分组或分类信息。通常是横轴，用于沿着横向方向分隔数据类别，每个项目通常对应一个矩形或点，矩形或点之间的距离是一致的，表示类别之间的区分。
- 'value' 数值轴，适用于表示数据的大小和变化程度。通常是纵轴，用于沿着纵向方向显示数量的大小或变化趋势。

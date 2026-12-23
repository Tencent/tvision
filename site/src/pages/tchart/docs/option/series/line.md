---
title: Line 折线图
isApi: true
---

## series_line.type

• **type**: `"line"`

图表类型

___

## series_line.data

• **data**: `unknown`

当前系列中的数据

___

## series_line.name

• `可选` **name**: `string`

当前数据系列名称

___

## series_line.areaStyle

• `可选` **areaStyle**: `Object`

区域填充样式。
设置后显示成区域面积图。

___

### series_line.areaStyle.color

• `可选` **color**: `string`

填充颜色

___

### series_line.areaStyle.gradient

• `可选` **gradient**: `boolean`

是否设置为渐变样式。
设置后，会自动根据当前折线的颜色，在区域包围盒内绘制一个自上而下、由系列色（15% 不透明度）过渡到全透明的线性渐变背景，透明度再乘以 `opacity`。

**`默认值`**

`false`

___

### series_line.areaStyle.opacity

• `可选` **opacity**: `number`

填充区透明度

___

## series_line.color

• `可选` **color**: `string`

自定义某个曲线的颜色。

___

## series_line.connectNulls

• **connectNulls**: ``false``

是否连接空数据。

当connectNulls配置为true, 如果两个数据点之间存在null的节点的情况，两个数据点会直接连接，修复断点的情况。

___

## series_line.fullNulls

• **fullNulls**: ``false``

是否自动填充空数据为0。

当fullNulls为true，如果非null点之间的null数据填充为0。

___

## series_line.label

• `可选` **label**: `Object`

数据标签样式

___

### series_line.label.color

• `可选` **color**: `string`

文字颜色

___

### series_line.label.fontFamily

• `可选` **fontFamily**: `string`

文字字体

___

### series_line.label.fontSize

• `可选` **fontSize**: `string` \| `number`

文字字号

___

### series_line.label.fontStyle

• `可选` **fontStyle**: `string`

文字样式

___

### series_line.label.fontWeight

• `可选` **fontWeight**: `string`

文字字重

___

### series_line.label.formatter

• `可选` **formatter**: (`value`: `string`) => `string` \| `MultiLabelOption[]`

其中，`value` 为当前数据项的数据文本。

当函数返回文本时，则直接展示该文本作为标签。
当返回一个 `MultiLabelOption` 对象数组时，会根据传入配置，结合样式配置，拆分为多行文本。


`MultiLabelOption`：
| 属性名 | 类型 | 描述 |
| :------ | :------ | :------ | 
| `color` | `string` | 文字颜色 |
| `text` | `string` | 文字内容 |
| `textStyle` | 类型如下 | 文字样式 |

textStyle 类型：
```ts
{
  color?: string;
  fontFamily?: string;
  fontSize?: number | string;
  fontStyle?: string;
  fontWeight?: number | string;
} 
```

___

## series_line.lineStyle

• `可选` **lineStyle**: `Object`

配置线的粗细，颜色和透明度等样式

___

### series_line.lineStyle.color

• `可选` **color**: `string`

线的颜色

___

### series_line.lineStyle.opacity

• `可选` **opacity**: `number`

线的透明度

___

### series_line.lineStyle.type

• `可选` **type**: ``"solid"`` \| ``"dashed"`` \| ``"dotted"``

线的类型

___

### series_line.lineStyle.width

• `可选` **width**: `number`

线的宽度

___

## series_line.markLine

• `可选` **markLine**: [`markLine`](/tchart/docs/option/markLine)

标识线配置

___

## series_line.sampling

• **sampling**: `boolean`

是否开启大数据优化

**`默认值`**

`false`

___

## series_line.showType

• `可选` **showType**: `string`[]

展示样式, 数组中可以包含 line ,bar, scatter | scatter-triangle

___

## series_line.smooth

• **smooth**: `boolean`

是否开启平滑曲线

**`默认值`**

`false`

___

## series_line.stack

• `可选` **stack**: `string`

数据堆叠。
同个类目轴上系列配置相同的 stack 值可以堆叠放置。

**`样例`**

```js
series: [
 {
   name: 'A',
   type: 'line',
   data: [2.4, 2.6, 2.4, 2.8, 3.1, 3.5],
   stack: 'a',
 },
 {
   name: 'B',
   type: 'line',
   data: [1.6, 1.8, 2.0, 2.5, 2.3, 2.4],
   stack: 'b',
 },
 {
   name: 'C',
   type: 'line',
   data: [1.6, 1.8, 2.0, 2.5, 2.3, 2.4],
   stack: 'a',
 }
]
```
此时会将 A 和 C 两组折线堆叠在一起，B 不会。

___

## series_line.step

• `可选` **step**: `string` \| `boolean`

开启阶梯折线图

___

## series_line.symbol

• `可选` **symbol**: `boolean` \| `Object`

折线坐标点上的固定symbol

___

### series_line.symbol.color

• `可选` **color**: `string`

圆心的颜色,默认为白色

___

### series_line.symbol.lineColor

• `可选` **lineColor**: `string`

圆圈的颜色,，默认和折线同色

___

### series_line.symbol.lineWidth

• `可选` **lineWidth**: `number`

空心时，圆圈的线宽，，默认为3

___

### series_line.symbol.radius

• `可选` **radius**: `number`

圆圈的半径，默认为5

___

## series_line.yAxisIndex

• `可选` **yAxisIndex**: `number`

坐标轴的索引。
配置多个 Y 轴时，用 `yAxisIndex` 指定折线对应的轴。默认双轴布局下，`0` 表示左侧 Y 轴，`1` 表示右侧 Y 轴。

---
title: Bar 条形图
isApi: true
---

## series_bar.type

• **type**: `"bar"`

图表类型

___

## series_bar.data

• **data**: `unknown`

当前系列中的数据

___

## series_bar.name

• `可选` **name**: `string`

当前数据系列名称

___

## series_bar.backgroundStyle

• `可选` **backgroundStyle**: `Object`

柱子背景配置

___

### series_bar.backgroundStyle.color

• `可选` **color**: `string`

背景颜色

___

### series_bar.backgroundStyle.interval

• `可选` **interval**: `boolean`

是否以间隔形式展示

___

## series_bar.barGap

• `可选` **barGap**: `string` \| `number`

柱子间距。

**`默认值`**

`2`

___

## series_bar.barMaxWidth

• `可选` **barMaxWidth**: `number`

柱子最大宽度

**`样例`**

```js
 barWidth: '50%',
 barMaxWidth: 16,
```

___

## series_bar.barMinHeight

• `可选` **barMinHeight**: `number`

柱子最小高度

**`样例`**

```js
当数据较小的情况下，为了让用户更容易选中，可以设置一个最小像素
barMinHeight: 5,
```

___

## series_bar.barWidth

• `可选` **barWidth**: `string` \| `number`

柱子宽度。
支持百分比和绝对值。

**`默认值`**

`'40%'`

___

## series_bar.color

• `可选` **color**: `string` \| `string`[]

自定义数据图形颜色。

支持配置一个颜色字符串，或者一个颜色字符串数组。优先级大于 `series.itemStyle.color`。

配置一个字符串时，当前数据系列的柱子颜色都使用这个颜色；配置颜色数组时，会按顺序依次在数组中循环获取颜色。

___

## series_bar.emphasis

• `可选` **emphasis**: `Object`

柱子高亮状态的样式定义

___

## series_bar.emphasis.itemStyle

• `可选` **itemStyle**: `Object`

柱子高亮状态下柱子的样式定义

___

### series_bar.emphasis.itemStyle.barBorderColor

• `可选` **barBorderColor**: `string`

柱子边框颜色。

___

### series_bar.emphasis.itemStyle.barBorderWidth

• `可选` **barBorderWidth**: `number`

柱子边框宽度（px）。以柱子边缘为中线向内外各扩半个线宽；`0` 表示不描边。

**`默认值`**

`1`

___

### series_bar.emphasis.itemStyle.color

• `可选` **color**: `string` \| `string`[]

柱子颜色。

支持配置一个颜色字符串，或者一个颜色字符串数组。优先级大于 `option.color`。

配置一个字符串时，当前数据系列的柱子颜色都使用这个颜色；配置颜色数组时，会按顺序依次在数组中循环获取颜色。

___

## series_bar.itemStyle

• `可选` **itemStyle**: `Object`

柱状图柱子图形配置。

___

### series_bar.itemStyle.barBorderColor

• `可选` **barBorderColor**: `string`

柱子边框颜色。

___

### series_bar.itemStyle.barBorderWidth

• `可选` **barBorderWidth**: `number`

柱子边框宽度（px）。以柱子边缘为中线向内外各扩半个线宽；`0` 表示不描边。

**`默认值`**

`1`

___

### series_bar.itemStyle.color

• `可选` **color**: `string` \| `string`[]

柱子颜色。

支持配置一个颜色字符串，或者一个颜色字符串数组。优先级大于 `option.color`。

配置一个字符串时，当前数据系列的柱子颜色都使用这个颜色；配置颜色数组时，会按顺序依次在数组中循环获取颜色。

___

## series_bar.label

• `可选` **label**: `Object`

柱状图数据标签配置

___

### series_bar.label.color

• `可选` **color**: `string`

文字颜色

___

### series_bar.label.fontFamily

• `可选` **fontFamily**: `string`

文字字体

___

### series_bar.label.fontSize

• `可选` **fontSize**: `string` \| `number`

文字字号

___

### series_bar.label.fontStyle

• `可选` **fontStyle**: `string`

文字样式

___

### series_bar.label.fontWeight

• `可选` **fontWeight**: `string`

文字字重

___

### series_bar.label.formatter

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

### series_bar.label.position

• `可选` **position**: ``"left"`` \| ``"top"`` \| ``"bottom"`` \| ``"right"`` \| ``"middle"`` \| ``"insideTop"`` \| ``"insideBottom"`` \| ``"insideLeft"`` \| ``"insideRight"``

数据标签基于数据图形的定位。

可选：
- top: 数据图形外部上方
- middle: 数据图形中心
- bottom: 数据图形外部下方
- left: 数据图形外部左边
- right: 数据图形外部右边
- insideTop: 数据图形内部上边缘
- insideBottom: 数据图形内部下边缘
- insideLeft: 数据图形内部左边缘
- insideRight: 数据图形内部右边缘

___

### series_bar.label.show

• `可选` **show**: `boolean`

___

## series_bar.showBackground

• `可选` **showBackground**: `boolean`

是否展示柱子背景

**`默认值`**

`false`

___

## series_bar.stack

• `可选` **stack**: `string`

数据堆叠。
同个类目轴上系列配置相同的 stack 值可以堆叠放置。

**`样例`**

```js
series: [
 {
   name: 'A',
   type: 'bar',
   data: [2.4, 2.6, 2.4, 2.8, 3.1, 3.5],
   stack: 'a',
 },
 {
   name: 'B',
   type: 'bar',
   data: [1.6, 1.8, 2.0, 2.5, 2.3, 2.4],
   stack: 'b',
 },
 {
   name: 'C',
   type: 'bar',
   data: [1.6, 1.8, 2.0, 2.5, 2.3, 2.4],
   stack: 'a',
 }
]
```
此时会将 A 和 C 两组柱子堆叠在一起，B 不会。

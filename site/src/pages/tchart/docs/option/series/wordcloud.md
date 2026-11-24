---
title: Wordcloud 词云
isApi: true
---

## series_wordcloud.type

• **type**: `'wordcloud'`

图表类型

___

## series_wordcloud.label

• `可选` **label**: `Object`

数据标签配置

___

### series_wordcloud.label.color

• `可选` **color**: `string`

文字颜色

___

### series_wordcloud.label.fontFamily

• `可选` **fontFamily**: `string`

文字字体

___

### series_wordcloud.label.fontSize

• `可选` **fontSize**: `string` \| `number`

文字字号

___

### series_wordcloud.label.fontStyle

• `可选` **fontStyle**: `string`

文字样式

___

### series_wordcloud.label.fontWeight

• `可选` **fontWeight**: `string`

文字字重

___

### series_wordcloud.label.formatter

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

### series_wordcloud.label.show

• `可选` **show**: `boolean`

是否显示数据标签

___

## series_wordcloud.calculateFromCenter

• `可选` **calculateFromCenter**: `boolean`

是否需要每次从中心重新计算位置，开启后计算速度将变慢，谨慎使用

**`Default`**

false

___

## series_wordcloud.data

• **data**: `Object`[]

数据源

___

### series_wordcloud.data.color

• `可选` **color**: `string`

自定义字体颜色

___

### series_wordcloud.data.fontSize

• `可选` **fontSize**: `number`

自定义字体大小，默认根据value计算

___

### series_wordcloud.data.name

• **name**: `string`

name 文本内容

___

### series_wordcloud.data.value

• **value**: `number`

value 值

___

## series_wordcloud.initialDistance

• `可选` **initialDistance**: `number`

起始点与极坐标中心的距离

**`Default`**

0

___

## series_wordcloud.openAdaptive

• `可选` **openAdaptive**: `boolean`

是否需要开启自适应

**`Dafult`**

false
开启后，为了避免部分内容不能显示问题将会根据数据自动计算字体大小

___

## series_wordcloud.openSingleColor

• `可选` **openSingleColor**: `boolean`

是否开启单色词云

**`Default`**

false

___

## series_wordcloud.radianStep

• `可选` **radianStep**: `number`

步长，步长越长，螺线上的位置点分布越稀疏

**`Default`**

0.1

___

## series_wordcloud.sizeRange

• `可选` **sizeRange**: [`number`, `number`]

字体大小范围

___

## series_wordcloud.spiralDistance

• `可选` **spiralDistance**: `number`

螺距，螺距越大，螺线越稀疏

**`Default`**

1

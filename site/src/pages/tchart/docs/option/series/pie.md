---
title: Pie 饼图
isApi: true
---

### series_pie.type

• **type**: ``"pie"``

数据序列类型，决定图表类型。

___

### series_pie.autoMerge

• `可选` **autoMerge**: `boolean`

是否开启自动合并数据功能。

**`默认值`**

`false`

___

### series_pie.autoMergePercent

• `可选` **autoMergePercent**: `number`

自动合并的数据占比阈值。
小于当前百分比的数据会被自动合并。这里的阈值需要在 (0, 50) 的区间内，不满足的阈值会被修正为默认值。

**`默认值`**

`1`

___

## series_pie.itemStyle

• `可选` **itemStyle**: `PieSerieItemStyle`

扇区样式配置

___

### series_pie.itemStyle.borderColor

• `可选` **borderColor**: `string`

扇区边框颜色。

___

### series_pie.itemStyle.borderRadius

• `可选` **borderRadius**: `number`[]

扇区圆角。
格式: [内环圆角, 外环圆角]。
饼图无效，内环设置为0有问题。

___

### series_pie.itemStyle.borderWidth

• `可选` **borderWidth**: `number`

扇区边框宽度。
单位 px。

___

## series_pie.label

• `可选` **label**: `Object`

数据标签样式

___

### series_pie.label.color

• `可选` **color**: `string`

文字颜色

___

### series_pie.label.fontFamily

• `可选` **fontFamily**: `string`

文字字体

___

### series_pie.label.fontSize

• `可选` **fontSize**: `string` \| `number`

文字字号

___

### series_pie.label.fontStyle

• `可选` **fontStyle**: `string`

文字样式

___

### series_pie.label.fontWeight

• `可选` **fontWeight**: `string`

文字字重

___

### series_pie.label.formatter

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

### series_pie.label.formatters

• `可选` **formatters**: `Object`

formatter 优先于 formatters.normal。

| 属性名 | 类型 |
| :------ | :------ |
| `hover?` | 同 `series_pie.label.formatter` |
| `normal?` | 同 `series_pie.label.formatter` |

___

### series_pie.label.layout

• `可选` **layout**: ``"outer"`` \| ``"inner"``

数据标签布局方式。

可选：
- `outer` 标签分布在扇形外围
- `inner` 标签集中在饼图中心展示，只展示当前悬停扇区对应的数据

**`默认值`**

`'outer'`

___

### series_pie.label.show

• `可选` **show**: `boolean`

___

## series_pie.labelLine

• `可选` **labelLine**: `Object`

标签连线样式

___

### series_pie.labelLine.lineStyle

• `可选` **lineStyle**: `Object`

标签连线线条配置

___

#### series_pie.labelLine.lineStyle.color

• `可选` **color**: `string`

线的颜色

___

#### series_pie.labelLine.lineStyle.opacity

• `可选` **opacity**: `number`

线的透明度

___

#### series_pie.labelLine.lineStyle.type

• `可选` **type**: ``"solid"`` \| ``"dashed"`` \| ``"dotted"``

线的类型

___

#### series_pie.labelLine.lineStyle.width

• `可选` **width**: `number`

线的宽度

___

### series_pie.labelLine.show

• `可选` **show**: `boolean`

是否显示标签连线

**`默认值`**

`true`

___

## series_pie.mergeItemName

• `可选` **mergeItemName**: `string`

自动合并的数据扇形展示的别名。
也就是说，合并得到的扇区，在图例、数据提示框等组件展示的标题都是以这个别名来展示。

**`默认值`**

`'其他'`

___

## series_pie.radius

• `可选` **radius**: (`string` \| `number`)[]

饼图半径。

由两个数组元素来定义饼图形状，第一个百分比表示内环相对于容器宽高较小者的比例，第二个百分比则为外环；如果只传入一个数组值，则表示扇形的半径值。

支持绝对值和百分比值，传入具体数字则为对应长度值，单位 px；传入百分比字符串则表示为容器宽高较小值对应比例的长度值。

**`默认值`**

`['60%']`

___

## series_pie.roseType

• `可选` **roseType**: ``"area"`` \| ``"radius"``

roseType 玫瑰图类型。

可选：
- `radius` 扇区圆心角展现数据的百分比，半径展现数据的大小。
- `area` 所有扇区圆心角相同，仅通过半径展现数据大小。

___

## series_pie.scaleSize

• `可选` **scaleSize**: `number`

扇区悬停时的放大值。单位为px。

**`默认值`**

`5`
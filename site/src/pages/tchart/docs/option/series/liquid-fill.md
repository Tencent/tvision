---
title: LiquidFill 水波图
isApi: true
---

## series_liquidFill.type

• **type**: `'liquidFill'`

图表类型

___

## series_liquidFill.label

• `可选` **label**: `Object`

数据标签配置

___

### series_liquidFill.label.color

• `可选` **color**: `string`

文字颜色

___

### series_liquidFill.label.fontFamily

• `可选` **fontFamily**: `string`

文字字体

___

### series_liquidFill.label.fontSize

• `可选` **fontSize**: `string` \| `number`

文字字号

___

### series_liquidFill.label.fontStyle

• `可选` **fontStyle**: `string`

文字样式

___

### series_liquidFill.label.fontWeight

• `可选` **fontWeight**: `string`

文字字重

___

### series_liquidFill.label.formatter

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

### series_liquidFill.label.show

• `可选` **show**: `boolean`

是否显示数据标签

___

## series_liquidFill.center

• `可选` **center**: (`string` \| `number`)[]

图表圆心位置。
这是一个数组结构，第一个元素表示圆心 x 方向坐标，第二个则为 y 轴坐标。
数组支持绝对值和百分比值，传入具体数字则为对应值，单位 px；传入百分比字符串则表示为对应方向尺寸对应比例值。

___

## series_liquidFill.data

• **data**: `Object`[]

水波图数据配置

___

### series_liquidFill.data.direction

• **direction**: `"left"` \| `"right"`

当前数据映射的波浪的流向。
可选：
- left: 从左到右
- right: 从右到左

___

### series_liquidFill.data.value

• **value**: `number`

数据值

___

### series_liquidFill.data.itemStyle

• **itemStyle**: `Object`

___

#### series_liquidFill.data.itemStyle.normal

• **normal**: `Object`

波浪配置

___

##### series_liquidFill.data.itemStyle.normal.color

• `可选` **color**: `string`

当前波浪颜色。
默认自动使用色彩轮盘的第一个配色。

___

##### series_liquidFill.data.itemStyle.normal.opacity

• `可选` **opacity**: `number`

当前波浪透明度。

**`默认值`**

`1`

___

### series_liquidFill.data.label

• **itemStyle**: `Object`

水波图标签

___

#### series_liquidFill.data.label.normal

• **itemStyle**: `Object`

水波图标签

___

##### series_liquidFill.data.label.normal.formatters

• `可选` **formatters**: `Object`

文本格式化函数


___

###### series_liquidFill.data.label.normal.formatters.normal.formatter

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

##### series_liquidFill.data.label.normal.position

• `可选` **position**: ``"center"``

标签位置。
暂只支持 center。

___

##### series_liquidFill.data.label.normal.show

• `可选` **show**: `boolean`

是否显示标签。

**`默认值`**

`true`

___

##### series_liquidFill.data.label.normal.textStyle

• `可选` **textStyle**: `Object`

标签样式

___

###### series_liquidFill.data.label.normal.textStyle.color

• `可选` **color**: `string`

文字颜色

___

###### series_liquidFill.data.label.normal.textStyle.fontFamily

• `可选` **fontFamily**: `string`

文字字体

___

###### series_liquidFill.data.label.normal.textStyle.fontSize

• `可选` **fontSize**: `string` \| `number`

文字字号

___

###### series_liquidFill.data.label.normal.textStyle.fontStyle

• `可选` **fontStyle**: `string`

文字样式

___

###### series_liquidFill.data.label.normal.textStyle.fontWeight

• `可选` **fontWeight**: `string`

文字字重

___

#### series_liquidFill.data.label.emphasis

• **itemStyle**: `Object`

水波图标签。同 `series_liquidFill.data.label.normal`

___

## series_liquidFill.outline

• `可选` **outline**: `Object`

圆的边框样式

___

### series_liquidFill.outline.borderDistance

• `可选` **borderDistance**: `number`

边框线与图表的距离 数字

___

### series_liquidFill.outline.itemStyle

• `可选` **itemStyle**: `Object`

边框配置

___

#### series_liquidFill.outline.itemStyle.borderColor

• `可选` **borderColor**: `string`

边框颜色。
默认自动使用色彩轮盘的第一个配色。

___

#### series_liquidFill.outline.itemStyle.borderWidth

• `可选` **borderWidth**: `number`

边框的宽度。单位为 px

**`默认值`**

`4`

___

#### series_liquidFill.outline.itemStyle.color

• `可选` **color**: `string`

当前波浪颜色。
默认自动使用色彩轮盘的第一个配色。

___

#### series_liquidFill.outline.itemStyle.opacity

• `可选` **opacity**: `number`

当前波浪透明度。

**`默认值`**

`1`

___

#### series_liquidFill.outline.itemStyle.shadowBlur

• `可选` **shadowBlur**: `number`

边框的阴影范围。
一旦设置了内外都有阴影。

**`默认值`**

`1`

___

#### series_liquidFill.outline.itemStyle.shadowColor

• `可选` **shadowColor**: `string`

边框的阴影颜色。
默认无阴影。

___


### series_liquidFill.outline.show

• `可选` **show**: `boolean`

是否显示

___

## series_liquidFill.radius

• `可选` **radius**: `string` \| `number`

水波图半径。
支持绝对值和百分比值，传入具体数字则为对应长度值，单位 px；传入百分比字符串则表示为容器宽高较小值对应比例的长度值。

**`默认值`**

`'30%'`

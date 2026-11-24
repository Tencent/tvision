---
title: Funnel 漏斗图
isApi: true
---

## series_funnel.type

• **type**: `"funnel"`

图表类型

___

## series_funnel.data

• **data**: `unknown`

当前系列中的数据

___

## series_funnel.name

• `可选` **name**: `string`

当前数据系列名称

___

## series_funnel.bottom

• `可选` **bottom**: `number`

漏斗图组件离容器下侧的距离

**`默认值`**

`65`

___

## series_funnel.conversion

• `可选` **conversion**: `Object`

转化率配置

___

### series_funnel.conversion.label

• `可选` **label**: `Object`

数据标签样式

___

#### series_funnel.conversion.label.color

• `可选` **color**: `string`

文字颜色

___

#### series_funnel.conversion.label.fontFamily

• `可选` **fontFamily**: `string`

文字字体

___

#### series_funnel.conversion.label.fontSize

• `可选` **fontSize**: `string` \| `number`

文字字号

___

#### series_funnel.conversion.label.fontStyle

• `可选` **fontStyle**: `string`

文字样式

___

#### series_funnel.conversion.label.fontWeight

• `可选` **fontWeight**: `string`

文字字重

___

#### series_funnel.conversion.label.formatter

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

### series_funnel.conversion.labelLine

• `可选` **labelLine**: `Object`

转化率标签连线配置

___

#### series_funnel.conversion.labelLine.lineStyle

• `可选` **lineStyle**: `Object`

标签连线样式配置。

___


#### series_funnel.conversion.labelLine.lineStyle.color

• `可选` **color**: `string`

线的颜色

___

##### series_funnel.conversion.labelLine.lineStyle.opacity

• `可选` **opacity**: `number`

线的透明度

___

##### series_funnel.conversion.labelLine.lineStyle.type

• `可选` **type**: ``"solid"`` \| ``"dashed"`` \| ``"dotted"``

线的类型

___

##### series_funnel.conversion.labelLine.lineStyle.width

• `可选` **width**: `number`

线的宽度

___

#### series_funnel.conversion.labelLine.show

• `可选` **show**: `boolean`

是否展示标签连线。

**`默认值`**

`false`

___

### series_funnel.conversion.show

• `可选` **show**: `boolean`

是否显示转化率标签

**`默认值`**

`false`

___

## series_funnel.emphasis

• `可选` **emphasis**: `Object`

高亮样式，如标签等

##### 属性

| 属性名 | 类型 | 描述 |
| :------ | :------ | :------ |
| `animationDuration?` | `number` | 动画时长。单位毫秒。 **`默认值`** `200` |
| `label?` | [`TextStyle`](common.TextStyle.md) | - |

___

## series_funnel.gap

• `可选` **gap**: `number`

数据图形间距

___

## series_funnel.label

• `可选` **label**: `Object`

漏斗图图形上的文本标签，可用于说明图形的一些数据信息，比如值，名称等

• `可选` **label**: `Object`

数据标签样式

___

### series_funnel.label.color

• `可选` **color**: `string`

文字颜色

___

### series_funnel.label.fontFamily

• `可选` **fontFamily**: `string`

文字字体

___

### series_funnel.label.fontSize

• `可选` **fontSize**: `string` \| `number`

文字字号

___

### series_funnel.label.fontStyle

• `可选` **fontStyle**: `string`

文字样式

___

### series_funnel.label.fontWeight

• `可选` **fontWeight**: `string`

文字字重

___

### series_funnel.label.formatter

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

## series_funnel.left

• `可选` **left**: `number`

漏斗图组件离容器左侧的距离

**`默认值`**

`0`

___

## series_funnel.max

• `可选` **max**: `number`

指定的数据最大值

___

## series_funnel.maxSize

• `可选` **maxSize**: `string`

数据最大值 max 映射的宽度

**`默认值`**

`'80%'`

___

## series_funnel.min

• `可选` **min**: `number`

指定的数据最小值

___

## series_funnel.minSize

• `可选` **minSize**: `string`

数据最小值 min 映射的宽度

___

## series_funnel.right

• `可选` **right**: `number`

漏斗图组件离容器右侧的距离

**`默认值`**

`0`

___

## series_funnel.top

• `可选` **top**: `number`

漏斗图组件离容器上侧的距离

**`默认值`**

`50`
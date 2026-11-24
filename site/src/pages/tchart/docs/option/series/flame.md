---
title: Flame 火焰图
isApi: true
---

## series_flame.type

• **type**: `"flame"`

图表类型

___

## series_flame.label

• `可选` **label**: `Object`

火焰图数据标签设置

___

### series_flame.label.color

• `可选` **color**: `string`

文字颜色

___

### series_flame.label.fontFamily

• `可选` **fontFamily**: `string`

文字字体

___

### series_flame.label.fontSize

• `可选` **fontSize**: `string` \| `number`

文字字号

___

### series_flame.label.fontStyle

• `可选` **fontStyle**: `string`

文字样式

___

### series_flame.label.fontWeight

• `可选` **fontWeight**: `string`

文字字重

___

### series_flame.label.formatter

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

### series_flame.label.show

• `可选` **show**: `boolean`

___

## series_flame.name

• `可选` **name**: `string`

当前数据系列名称

___

## series_flame.backgroundStyle

• `可选` **backgroundStyle**: `Object`

背景配置

___

### series_flame.backgroundStyle.show

• `可选` **show**: `boolean`

是否显示

___

### series_flame.backgroundStyle.startColor

• `可选` **startColor**: `string`

起始色值

___

### series_flame.backgroundStyle.stopColor

• `可选` **stopColor**: `string`

结尾色值

___

## series_flame.data

• `可选` **data**: `Object`

数据源

___

### series_flame.data.children

• `可选` **children**: `Object`

children数据，递归结构，类型和 `series_flame.data` 一致。

___

### series_flame.data.fillColor

• `可选` **fillColor**: `string`

填充颜色，默认根据色调自动计算

___

### series_flame.data.labelColor

• `可选` **labelColor**: `string`

字体颜色，默认根据色调自动计算

___

### series_flame.data.name

• `可选` **name**: `string`

name 名称

___

### series_flame.data.value

• **value**: `number`

value 值

___

## series_flame.descriptions

• `可选` **descriptions**: `Object`[]

描述，绘制背景时搭配使用

___

### series_flame.descriptions.color

• `可选` **color**: `string`

文字颜色

___

### series_flame.descriptions.fontSize

• `可选` **fontSize**: `number`

字体大小

**`Default`**

12

___

### series_flame.descriptions.show

• `可选` **show**: `boolean`

是否显示

___

### series_flame.descriptions.text

• `可选` **text**: `string`

展示文本

___

### series_flame.descriptions.transformX

• `可选` **transformX**: (`width`: `any`, `height`: `any`) => `number`

##### 属性

▸ (`width`, `height`): `number`

X偏移

##### 参数

| 属性名 | 类型 |
| :------ | :------ |
| `width` | `any` |
| `height` | `any` |

##### 返回值

`number`

___

### series_flame.descriptions.transformY

• `可选` **transformY**: (`width`: `any`, `height`: `any`) => `number`

##### 属性

▸ (`width`, `height`): `number`

Y偏移

##### 参数

| 属性名 | 类型 |
| :------ | :------ |
| `width` | `any` |
| `height` | `any` |

##### 返回值

`number`

___

## series_flame.hue

• `可选` **hue**: ``""`` \| ``"cold"``

火焰图色调，默认暖色调

___

## series_flame.itemStyle

• `可选` **itemStyle**: `Object`

火焰图方块配置

### series_flame.itemStyle.calcFillColor

• `可选` **calcFillColor**: (`data`: `FlameRectData`) => `string`

##### 属性

▸ (`data`): `string`

方块颜色
优先级：series.data.fillColor > series.itemStyle.calcFillColor(data) > 随机默认颜色

##### 返回值

`string`

___

### series_flame.itemStyle.calcLabelColor

• `可选` **calcLabelColor**: (`data`: `FlameRectData`, `colorIndex`: `number`) => `string`

##### 属性

▸ (`data`, `colorIndex`): `string`

方块文本颜色
优先级：series.data.labelColor > series.itemStyle.calcLabelColor(data) > 随机默认颜色

##### 返回值

`string`

___

### series_flame.itemStyle.height

• `可选` **height**: `number`

方块高度

**`Default`**

20

___

### series_flame.itemStyle.minHeight

• `可选` **minHeight**: `number`

方块最小高度，方块自适应高度计算，最终计算结果不会超过height

**`Default`**

1

___

### series_flame.itemStyle.padding

• `可选` **padding**: `number`

方块间距大小

**`Default`**

1
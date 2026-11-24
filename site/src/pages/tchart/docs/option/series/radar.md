---
title: Radar 雷达图
isApi: true
---

## series_radar.type

• **type**: `'radar'`

图表类型

___

## series_radar.label

• `可选` **label**: `Object`

数据标签配置

___

### series_radar.label.color

• `可选` **color**: `string`

文字颜色

___

### series_radar.label.fontFamily

• `可选` **fontFamily**: `string`

文字字体

___

### series_radar.label.fontSize

• `可选` **fontSize**: `string` \| `number`

文字字号

___

### series_radar.label.fontStyle

• `可选` **fontStyle**: `string`

文字样式

___

### series_radar.label.fontWeight

• `可选` **fontWeight**: `string`

文字字重

___

### series_radar.label.formatter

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

### series_radar.label.show

• `可选` **show**: `boolean`

是否显示数据标签

___

## series_radar.data

• **data**: `Object`[]

___

### series_radar.data.areaStyle

• `可选` **areaStyle**: `Object`

数据图形填充样式

___

### series_radar.data.areaStyle.color

• `可选` **color**: `string`

当前数据系列围成的区域背景色。
没有配置则不展示面积区域效果。

___

### series_radar.data.areaStyle.opacity

• `可选` **opacity**: `number`

当前数据系列围成的区域透明度。

___

### series_radar.data.lineStyle

• `可选` **lineStyle**: `Object`

数据图形线条样式

___

### series_radar.data.lineStyle.width

• `可选` **width**: `number`

数据图形的线条宽度。优先级大于 `option.radar.lineStyle.width`。

___

### series_radar.data.name

• **name**: `string`

数据系列名称。

___

### series_radar.data.value

• **value**: `number`[]

数据系列的数据

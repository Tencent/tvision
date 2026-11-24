---
title: Gauge 仪表盘
isApi: true
---

## series_gauge.type

• **type**: `'gauge'`

图表类型

___

## series_gauge.data

• **data**: `unknown`

当前系列中的数据

___

## series_gauge.label

• `可选` **label**: `Object`

数据标签配置

___

### series_gauge.label.color

• `可选` **color**: `string`

文字颜色

___

### series_gauge.label.fontFamily

• `可选` **fontFamily**: `string`

文字字体

___

### series_gauge.label.fontSize

• `可选` **fontSize**: `string` \| `number`

文字字号

___

### series_gauge.label.fontStyle

• `可选` **fontStyle**: `string`

文字样式

___

### series_gauge.label.fontWeight

• `可选` **fontWeight**: `string`

文字字重

___

### series_gauge.label.formatter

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

### series_gauge.label.show

• `可选` **show**: `boolean`

是否显示数据标签

___

## series_gauge.name

• `可选` **name**: `string`

当前数据系列名称

___

### series_gauge.axisLabel

• `可选` **axisLabel**: `Object`

仪表盘刻度标签配置

___

### series_gauge.axisLabel.color

• `可选` **color**: `string`

文字颜色

___

### series_gauge.axisLabel.fontFamily

• `可选` **fontFamily**: `string`

文字字体

___

### series_gauge.axisLabel.fontSize

• `可选` **fontSize**: `string` \| `number`

文字字号

___

### series_gauge.axisLabel.fontStyle

• `可选` **fontStyle**: `string`

文字样式

___

### series_gauge.axisLabel.fontWeight

• `可选` **fontWeight**: `string`

文字字重

___

### series_gauge.axisLabel.formatter

• `可选` **formatter**: (`value`: `string`) => `string`

##### 属性

▸ (`value`): `string`

文字格式化函数。

##### 参数

| 属性名 | 类型 |
| :------ | :------ |
| `value` | `string` |

##### 返回值

`string`

___

### series_gauge.axisLabel.show

• `可选` **show**: `boolean`

是否显示刻度标签。

**`默认值`**

`false`

___

### series_gauge.axisLine

• `可选` **axisLine**: `Object`

仪表盘刻度轴线配置

___

### series_gauge.axisLine.gapWidth

• `可选` **gapWidth**: `string`

刻度轴线和表盘的间距。
支持绝对值和百分比值，不同类型的配置表现同仪表盘 series.axisLine.width。

___

### series_gauge.axisLine.lineStyle

• `可选` **lineStyle**: `Object`

轴线样式配置

___

#### series_gauge.axisLine.lineStyle.color

• `可选` **lineStyle**: `string`[]

轴线颜色。
默认使用轮盘的第一个颜色。 支持传入一组颜色。在配置了 `series.threshold` 时，支持数据在不同的阈值范围时，使用对应的颜色。

___

### series_gauge.axisLine.show

• `可选` **show**: `boolean`

是否显示刻度轴线。

**`默认值`**

`true`

___

### series_gauge.axisLine.width

• `可选` **width**: `string` \| `number`

刻度轴线宽度。
支持绝对值和百分比值，传入具体数字则为对应的宽度值，单位 px，传入百分比字符串则表示为 series.radius 定义下的半径的对应比例长度。

**`默认值`**

`'1%'`

**`样例`**

```JS
series: {
   name: '注册人数目标',
   type: 'gauge',
   min: 0,
   max: 100,
   detail: { show: true, unit: '%' },
   data: [{ name: '注册用户', value: 7 }],
   radius: ['65%', '80%'],
   axisLine: {
     width: '1%',
   }
 }
```
假如当前容器宽高是 800x500，此时 axisLine.width 得到的实际像素值为 500 * 0.8 * 0.01 = 4px。

___

## series_gauge.background

• `可选` **background**: `string`

仪表盘背景色。

**`默认值`**

`'rgba(24, 24, 24, 0.05)'`

___

## series_gauge.detail

• `可选` **detail**: `Object`

仪表盘中央文本配置

___

### series_gauge.detail.color

• `可选` **color**: `string`

文字颜色

___

### series_gauge.detail.fontFamily

• `可选` **fontFamily**: `string`

文字字体

___

### series_gauge.detail.fontSize

• `可选` **fontSize**: `string` \| `number`

文字字号

___

### series_gauge.detail.fontStyle

• `可选` **fontStyle**: `string`

文字样式

___

### series_gauge.detail.fontWeight

• `可选` **fontWeight**: `string`

文字字重

___

### series_gauge.detail.formatter

• `可选` **formatter**: (`value`: `string`) => `string`

##### 属性

▸ (`value`): `string`

文字格式化函数。

##### 参数

| 属性名 | 类型 |
| :------ | :------ |
| `value` | `string` |

##### 返回值

`string`

___

### series_gauge.detail.show

• `可选` **show**: `boolean`

是否展示中央文本。

**`默认值`**

`true`

___

### series_gauge.detail.unit

• `可选` **unit**: `string`

中央文本单位名称。

___

## series_gauge.max

• `可选` **max**: `number`

仪表盘最大的数据值

**`默认值`**

`100`

___

## series_gauge.min

• `可选` **min**: `number`

仪表盘最小的数据值。

**`默认值`**

`0`

___

## series_gauge.radius

• `可选` **radius**: (`string` \| `number`)[]

仪表盘半径。

由两个数组元素来定义表盘形状，第一个百分比表示内环相对于容器宽高较小者的比例，第二个百分比则为外环。

支持绝对值和百分比值，传入具体数字则为对应长度值，单位 px；传入百分比字符串则表示为容器宽高较小值对应比例的长度值。

**`默认值`**

`['65%', '80%']`

___

## series_gauge.threshold

• `可选` **threshold**: `number`[]

仪表盘阈值设置。
通过传入一组数值，在仪表盘两个最值定义的区间，划分成几个子区间。
通过结合 `series.axisLine.lineStyle.color` 配置，实现自动根据数据所处阈值区间，将视觉效果自动设置为对应颜色。

**`样例`**

```js
{
   name: '年营业利润率',
   type: 'gauge',
   min: 0,
   max: 100,
   thresholds: [25, 50, 75],
   axisLine: {
     lineStyle: { color: ['#0052D9', '#2BA471', '#E37318', '#D54941'] },
   },
   data: [{ name: '年营业利润率', value: 80 }],
 }
```
这里通过 `threshold` 配置，将仪表盘划分成 0-25、25-50，50-75，75-100 几个区间。
此时传入的数据是 80，那么它落在了第四个区间，因此会自动切换到最后一个颜色 `#D54941`

___

## series_gauge.title

• `可选` **title**: `Object`

仪表盘标题

___

### series_gauge.title.color

• `可选` **color**: `string`

文字颜色

___

### series_gauge.title.fontFamily

• `可选` **fontFamily**: `string`

文字字体

___

### series_gauge.title.fontSize

• `可选` **fontSize**: `string` \| `number`

文字字号

___

### series_gauge.title.fontStyle

• `可选` **fontStyle**: `string`

文字样式

___

### series_gauge.title.fontWeight

• `可选` **fontWeight**: `string`

文字字重

___

### series_gauge.title.show

• `可选` **show**: `boolean`

是否展示仪表盘标题。

**`默认值`**

`true`

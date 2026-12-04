---
title: Legend 图例
isApi: true
---

## legend.color

• `可选` **color**: `string`

图例颜色

___

## legend.data

• `可选` **data**: `string`[]

图例的数据数组。
默认为空。也可以作为字符串数组，数组每一项对应数据系列的 name 字段。

如果 data 没有设置，则自动展示所有数据系列。

如果传入了具体数据系列的 name，则只展示数组中各项对应的数据系列。

**`样例`**

假如 series 传入数据：
```js
[
   { type: 'line', name: 'Series A', ... },
   { type: 'line', name: 'Series B', ... },
];
```
图例配置：
```
legend.data = ['Series A']
```
此时图例只会展示 Series A。

___

## legend.icon

• `可选` **icon**: ``"square"`` \| ``"round"`` \| ``"rect"``

图例图标类型。
可选：
- `rect` - 矩形
- `square` - 正方形 (宽高均取 `iconWidth` 的值)
- `round` - 圆形 (宽高均取 `iconWidth` 的值)

___

## legend.iconHeight

• `可选` **iconHeight**: `number`

图例图标高度

___

## legend.iconTextGap

• `可选` **iconTextGap**: `number`

图例图标和标签的间距

**`默认值`**

`8`

___

## legend.iconWidth

• `可选` **iconWidth**: `number`

图例图标宽度

___

## legend.inactiveColor

• `可选` **inactiveColor**: `string`

图例关闭时的颜色

___

## legend.inactiveTextColor

• `可选` **inactiveTextColor**: `string`

图例关闭时图例标签文字的颜色。没有配置则默认取 `inactiveColor`

___

## legend.itemGap

• `可选` **itemGap**: `number`

图例每项之间的间距（纵向则为纵向的间距）

**`默认值`**

`16`

___

## legend.padding

• `可选` **padding**: `number` \| `number`[]

图例整体的内填充。

**`默认值`**

`[12, 0, 0, 0]`

**`样例`**

支持传入单个数值，或者一个数字数组
```js
// 设置四个方向的内填充为 4
padding: 4
// 设置上下方向的内填充为 4，左右方向的内填充为 8
padding: [4, 8]
// 设置上内填充为 4，下内填充为 8，左右方向内填充为 12
padding: [4, 12, 8]
// 根据“上-右-下-左”的顺序，分别设置四个方向的内填充
padding: [4, 8, 12, 8]
```

___

## legend.show

• `可选` **show**: `boolean`

是否显示图例。

**`默认值`**

`true`

___

## legend.textStyle

• `可选` **textStyle**: `Object`

图例文本配置

### legend.textStyle.color

• `可选` **color**: `string`

文字颜色

___

### legend.textStyle.fontFamily

• `可选` **fontFamily**: `string`

文字字体

___

### legend.textStyle.fontSize

• `可选` **fontSize**: `string` \| `number`

文字字号

___

### legend.textStyle.fontStyle

• `可选` **fontStyle**: `string`

文字样式

___

### legend.textStyle.fontVariant

• `可选` **fontVariant**: `string`

___

### legend.textStyle.fontWeight

• `可选` **fontWeight**: `string`

文字字重

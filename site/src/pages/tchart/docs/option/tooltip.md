---
title: Tooltip 数据提示框
isApi: true
---

## tooltip.axisPointer

• `可选` **axisPointer**: `Object`

数据提示器配置。
是一个基于坐标轴来指示当前刻度的交互组件。当用户鼠标悬停在图表视图的数据点上时，该组件会自动出现。
默认是通过指示线的形式来展示。

### tooltip.axisPointer.lineStyle

• `可选` **lineStyle**: `Object`

直线数据指示器图形样式。当 `type=line` 时生效。

___

#### tooltip.axisPointer.lineStyle.color

• `可选` **color**: `string`

线的颜色

___

#### tooltip.axisPointer.lineStyle.opacity

• `可选` **opacity**: `number`

线的透明度

___

#### tooltip.axisPointer.lineStyle.type

• `可选` **type**: ``"solid"`` \| ``"dashed"`` \| ``"dotted"``

线条样式类型

___

#### tooltip.axisPointer.lineStyle.width

• `可选` **width**: `number`

线的宽度

___

### tooltip.axisPointer.shadowStyle

• `可选` **shadowStyle**: `Object`

阴影数据指示器图形样式。当 `type=shadow` 时生效。

___

#### tooltip.axisPointer.shadowStyle.shadowBlur

• `可选` **shadowBlur**: `number`

阴影模糊值

___

#### tooltip.axisPointer.shadowStyle.shadowOffsetX

• `可选` **shadowOffsetX**: `number`

阴影x方向的偏移值

___

#### tooltip.axisPointer.shadowStyle.shadowOffsetY

• `可选` **shadowOffsetY**: `number`

阴影y方向的偏移值

___

### tooltip.axisPointer.show

• `可选` **show**: `boolean`

是否展示数据指示器。

**`默认值`**

`true`

___

### tooltip.axisPointer.type

• `可选` **type**: ``"line"`` \| ``"shadow"``

指示器类型。

可选：
- `line` 直线指示器
- `shadow` 阴影指示器

**`默认值`**

`'line'`(条形图默认为 `shadow`)

___

## tooltip.formatter

• `可选` **formatter**: (`params`: `GraphTooltipFormatterParam`[]) => `string`

##### 属性

▸ (`params`): `Object`

数据提示框内容格式化函数。
最后返回的是一段 HTML 代码。

##### 参数

| 属性名 | 类型 | 描述 |
| :------ | :------ | :------ |
| `color` | `string` \| `string`[] | 数据图形的颜色 |
| `data` | `Object` | 传入的原始数据项 |
| `dataIndex` | `number` | 数据在传入的 data 数组中的 index |
| `marker` | `string` \| `string`[] | tooltip 数据标记的 html |
| `name` | `string` \| `string`[] | 数据名、类目名。如：x轴的值。一般为string。特别地，磁盘分区图的name是一组name集合，此时相应的，value、color、marker都是数组 |
| `seriesIndex` | `number` | 系列在传入的 option.series 中的 index |
| `seriesName` | `string` | 数据系列名称 |
| `seriesType` | `string` | 数据系列类型 |
| `value` | `number` \| `Object` \| `any`[] | 传入的数据值 |

##### 返回值

`string`

___

## tooltip.show

• `可选` **show**: `boolean`

是否显示数据提示框。
除了不支持 tooltip 的图表类型，均默认展示。

**`默认值`**

`true`

___

## tooltip.styles

• `可选` **styles**: `Object`

数据提示框样式配置。

### tooltip.styles.backgroundColor

• `可选` **backgroundColor**: `string`

数据提示框背景色

**`默认值`**

`'rgba(255, 255, 255, 0.95)'`

___

### tooltip.styles.border

• `可选` **border**: `string`

数据提示框边框样式。格式同 css 样式一致。

**`样例`**

`border: '1px solid #000'`

___

### tooltip.styles.borderRadius

• `可选` **borderRadius**: `string`

数据提示框边框圆角值

**`默认值`**

`'4px'`

___

### tooltip.styles.boxShadow

• `可选` **boxShadow**: `string`

数据提示框阴影。格式与 css 阴影样式一致。

___

### tooltip.styles.color

• `可选` **color**: `string`

数据提示框文本颜色

**`默认值`**

`'rgba(0, 0, 0, 0.6)'`

___

### tooltip.styles.display

• `可选` **display**: `string`

数据提示框显示类型。格式与 css display 样式一致，一般可以不填。

**`默认值`**

`'block'`

___

### tooltip.styles.font

• `可选` **font**: `string`

数据提示框整体字体配置。

**`默认值`**

`'12px/20px -apple-system,BlinkMacSystemFont,Segoe UI,Roboto,Hiragino Sans GB,Microsoft YaHei UI,Microsoft YaHei,Source Han Sans CN,sans-serif,Apple Color Emoji,Segoe UI Emoji,Segoe UI Symbol'`

___

### tooltip.styles.padding

• `可选` **padding**: `string`

数据提示框内填充值。

**`默认值`**

`'16px'`

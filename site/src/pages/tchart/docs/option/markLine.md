---
title: MarkLine 标识线
isApi: true
---

图表标线

### markLine.data

• `可选` **data**: ({ `name?`: `string` ; `type`: ``"max"`` ; `yAxisIndex?`: `number`  } \| { `symbol?`: ``"circle"`` \| ``"circle"``[] ; `xAxis?`: `string` \| `number` ; `yAxis?`: `number` ; `yAxisIndex?`: `number`  })[]

标线配置

___

### markLine.label

• `可选` **label**: `Object`

##### 属性

| 属性名 | 类型 | 描述 |
| :------ | :------ | :------ |
| `color?` | `string` | 文字颜色 |
| `fontFamily?` | `string` | 文字字体 |
| `fontSize?` | `string` \| `number` | 文字字号 |
| `fontStyle?` | `string` | 文字样式 |
| `fontWeight?` | `string` | 文字字重 |
| `opacity` | `number` | 透明度 |

___

### markLine.lineStyle

• `可选` **lineStyle**: `Object`

##### 属性

| 属性名 | 类型 |
| :------ | :------ |
| `normal?` | { `color?`: `string` ; `opacity?`: `number` ; `type?`: ``"solid"`` \| ``"dashed"`` \| ``"dotted"`` ; `width?`: `number`  } |
| `normal.color?` | `string` |
| `normal.opacity?` | `number` |
| `normal.type?` | ``"solid"`` \| ``"dashed"`` \| ``"dotted"`` |
| `normal.width?` | `number` |

___

### markLine.precision

• `可选` **precision**: `number`

标线标签展示数据时的精度

___

### markLine.symbol

• `可选` **symbol**: ``"circle"``

标线端点类型

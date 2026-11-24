---
title: 辅助线
description: Reference Lines
---
## 定义
辅助线是指图表中用于辅助观察数据之间相互关系的辅助线条，其作用是让用户更容易读懂图表中的数据。

## 构成
辅助线由两部分构成：**线、文本标签/数据标签**
<img src="https://tvision-data-1251763868.cos.ap-guangzhou.myqcloud.com/design/line1.png">

## 何时使用
辅助线用于帮助用户更好地理解数据。通常在以下场景使用：
- **显示目标：** 帮助用户更好地理解数据与目标之间的差距。
- **强调数据：** 把用户注意力集中在某个数据点或数据范围上，强调数据的重要性。
- **帮助比较：** 在多组数据的场景，帮用户更好地比较数据之间的差异。

## 类型
辅助线包含3大类：参考线、阈值线、标识线，分别应用于不同场景。

### 1. 参考线
参考线适用于提示参考信息，常见的参考值包括平均值、中位数等。
<img src="https://tvision-data-1251763868.cos.ap-guangzhou.myqcloud.com/design/line2.png">

**使用原则：** 
参考线通常使用 中性色，因不具备特殊含义。多条参考线也常使用相同的 中性色。

### 2. 阈值线
阈值线适用于提示风险水平，预警数据是否已超出某个阈值。
<img src="https://tvision-data-1251763868.cos.ap-guangzhou.myqcloud.com/design/line3.png">

**使用原则：**
阈值线通常使用 语义色，以区分不同的数据区域。在同一图表中也可以使用多个 语义色，设置多条阈值线。
<img src="https://tvision-data-1251763868.cos.ap-guangzhou.myqcloud.com/design/line4.png">

阈值线通常在数值轴上使用，但不能在分类轴上使用。
<img src="https://tvision-data-1251763868.cos.ap-guangzhou.myqcloud.com/design/line5.png">

### 3. 标识线
标识线适用于以十字线的方式准确标识出重要数据（如峰值）。
<img src="https://tvision-data-1251763868.cos.ap-guangzhou.myqcloud.com/design/line6.png">

---
title: 数据标签
description: Value Display
---

## 定义
在图表中，数据标签用于显示数据点的数值，或说明数据点的含义，帮助读者更直观地阅读数据。
<img src="https://tvision-data-1251763868.cos.ap-guangzhou.myqcloud.com/design/value1.png">

## 构成
数据标签由两部分构成：数值/文本、标签连线。标签连线不一定在所有图表中出现。
<img src="https://tvision-data-1251763868.cos.ap-guangzhou.myqcloud.com/design/value2.png">

## 何时使用
一般情况下，不建议图表默认开启数据标签，因为数据标签可能会遮挡其他元素，使图表显示混乱。但在以下场景中，适合使用数据标签：
- 数据点数量较少的场景，数据标签能更直观地展示数据，提高图表阅读效率（无需鼠标hover查看tooltip）。
- 需要精确度量和比较数据的场景，数据标签可以帮助读者准确地读取数据。
- 展示某些特殊信息的场景，如展示最大值、最小值等。
- 将图表作为报告或演示材料进行展示的场景，因为这类场景无法使用tooltip辅助查看数据的具体值。

## 位置
数据标签通常显示在数据点附近，不同类型的图表具体位置有所不同，常见位置如下：

<img src="https://tvision-data-1251763868.cos.ap-guangzhou.myqcloud.com/design/value3.png">

## 颜色
数据标签的文字颜色通常使用中性色，并建议增加1px的背景色外描边，使标签在复杂的图表环境中更加清晰可见。
<img src="https://tvision-data-1251763868.cos.ap-guangzhou.myqcloud.com/design/value4.png">

当数据标签在图形内部时，标签的文字颜色根据文字与背景的对比度来确定，遵循WCAG 2.0的标准。
<img src="https://tvision-data-1251763868.cos.ap-guangzhou.myqcloud.com/design/value5.png">

## 设计建议
使用数据标签时，应保证标签清晰易读，避免重叠影响阅读。TVision对部分图表的数据标签进行了布局算法优化，偏移标签位置，最大程度地避免重叠。
<img src="https://tvision-data-1251763868.cos.ap-guangzhou.myqcloud.com/design/value6.png">

为提升数据的易读性和美观度，可考虑只在关键数据点上显示数据标签。
<img src="https://tvision-data-1251763868.cos.ap-guangzhou.myqcloud.com/design/value7.png">

对于较长的标签，可考虑使用省略号代替一部分文字。需注意的是，文本类标签可省略，数值类标签不可省略。
<img src="https://tvision-data-1251763868.cos.ap-guangzhou.myqcloud.com/design/value8.png">

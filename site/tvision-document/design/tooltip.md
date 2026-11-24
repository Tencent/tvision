---
title: 数据提示
description: Tooltip
---

## 定义
鼠标悬停在图表时出现的信息框，用于显示与图表数据相关的详细信息。
<img src="https://tvision-data-1251763868.cos.ap-guangzhou.myqcloud.com/design/tooltip1.png">

## 构成
数据提示由两部分构成：**数据信息、鼠标经过状态**。

### 1.数据信息
数据信息通常采用提示框的形式，框内信息包括：图形形状、文本标签、数据值。 
<img src="https://tvision-data-1251763868.cos.ap-guangzhou.myqcloud.com/design/tooltip2.png">

<img src="https://tvision-data-1251763868.cos.ap-guangzhou.myqcloud.com/design/tooltip3.png">

### 2. 鼠标经过状态
鼠标经过状态指鼠标hover数据后的反馈效果。不同的图表有不同的反馈效果，此处总结常见图表的反馈样式。
<img src="https://tvision-data-1251763868.cos.ap-guangzhou.myqcloud.com/design/tooltip4.png">

## 何时使用
常用于图表的交互过程中，在鼠标经过时为用户提供更多信息，而不会使图表在默认状态下变得过于复杂。

## 位置
数据提示的常见位置有以下3种：

**跟随鼠标：** 当鼠标经过某个数据点上，数据提示跟随鼠标的位置。TVision默认采用这种方式。
<img src="https://tvision-data-1251763868.cos.ap-guangzhou.myqcloud.com/design/tooltip5.png">

**图表顶部/底部：** 当鼠标经过某个数据点上，数据提示跟随鼠标的位置。TVision默认采用这种方式。
<img src="https://tvision-data-1251763868.cos.ap-guangzhou.myqcloud.com/design/tooltip6.png">

**特殊情况：** 数据信息直接展示在图形内部或附近。
<img src="https://tvision-data-1251763868.cos.ap-guangzhou.myqcloud.com/design/tooltip7.png">
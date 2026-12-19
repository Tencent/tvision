---
title: 缩略轴
description: Datazoom
---

## 定义
缩略轴是图表中一种选择数据范围的交互组件，提供缩放或平移数据等交互操作，让用户在大量数据中快速定位局部区域，查看数据的细节。

## 构成
缩略轴由三部分构成：**操作手柄、选定数据范围、全部数据范围**。
<img src="https://tvision-data-1251763868.cos.ap-guangzhou.myqcloud.com/design/datazoom1.png">

## 何时使用
适用于包含大量数据（尤其大量时间序列数据）的图表，如折线图、柱状图、K线图、散点图、气泡图等。

## 位置
缩略轴通常位于图表下方或右侧，因为这些位置可以让用户更方便地操作缩略轴组件，同时也不会对数据展示造成干扰。
<img src="https://tvision-data-1251763868.cos.ap-guangzhou.myqcloud.com/design/datazoom2.png">

## 交互

### 1. 更改数据范围
通过拖拽操作手柄的方式，调整选定范围的起始点。
<img src="https://tvision-data-1251763868.cos.ap-guangzhou.myqcloud.com/design/datazoom3.png">

### 2. 平移数据范围
通过平移的方式，移动整个选定范围。
<img src="https://tvision-data-1251763868.cos.ap-guangzhou.myqcloud.com/design/datazoom4.png">
---
title: 图例
description: Legend
---

## 定义
图例是图表中的辅助元素，用于解释图表中的不同数据系列或分类，也辅助图表进行数据筛选。
<img src="https://tvision-data-1251763868.cos.ap-guangzhou.myqcloud.com/design/legend1.png">

## 构成
图例由两部分构成：**映射图形、文本标签**
<img src="https://tvision-data-1251763868.cos.ap-guangzhou.myqcloud.com/design/legend2.png">

其中 映射图形 会使用到 **颜色、形状、纹理** 三种视觉标记。为了让用户更直观的查看和理解图表，多种视觉标记可同时使用。
<img src="https://tvision-data-1251763868.cos.ap-guangzhou.myqcloud.com/design/legend3.png">

建议不同类型图表采用不同形状的图例，可以帮助用户高效阅读图表，尤其在组合图表（如折线柱状图）中，使数据更加直观易懂。 一般来说，方形图例用于 柱状图、条形图、漏斗图 等图表；圆形图例用于 饼图、环图、散点图、气泡图 等图表；线形图例用于 折线图、面积图、雷达图 等图表。
<img src="https://tvision-data-1251763868.cos.ap-guangzhou.myqcloud.com/design/legend4.png">

## 何时使用
当图表中存在多个分类或数据系列时，可使用图例来帮助用户区分。

## 位置
图例的位置可以分布在图表的上方（居左、居中、居右），图表下方（居左、居中、居右），图表左侧（居上、居中、居下），图表右侧（居上、居中、居下）。不同项目可根据自身业务需求（包括图表类型、图例重要度、图例交互频率、排版美观性等因素）来决定。其中常见的位置是图表上方、右侧、下方，各有其优势：
- 图表上方：该位置使图例更加显著，更符合视觉动线，用户可按标题-图例-图表的顺序从上到下自然阅读图表。
- 图表下方：该位置使图表更加显著，让用户的视觉重点放在图表上，并且图例的交互操作更方便。
- 图表右侧：该位置充分利用图表空间，适用于非直角坐标系的图表或图形纵向排列的图表，并且图例的交互操作更方便。

TVision默认两个图例位置：**图表下方居中（横向排列）、图表右侧居中（纵向排列）**。

### 1. 图表下方居中（横向排列）
图表下方居中（横向排列）的图例常用于：折线图、面积图、折柱图、分组柱状图、堆叠条形图、瀑布图、散点图、气泡图……
在大多数业务场景中，推荐图例位于图表下方居中（横向排列）位置，让视线聚焦在主要图表上。另外，当页面具备多种不同类型图表时，也推荐通用图表下方居中的位置，便于页面统一。
<img src="https://tvision-data-1251763868.cos.ap-guangzhou.myqcloud.com/design/legend5.png">

<img src="https://tvision-data-1251763868.cos.ap-guangzhou.myqcloud.com/design/legend6.png">

### 2. 图表右侧居中（纵向排列）
图表右侧居中（纵向排列）的图例常用于：分组条形图、堆叠柱状图、堆叠面积图、饼图、环图、玫瑰图、漏斗图……由于这类图表通常纵向排列，将图例放于右侧并纵向排列，有利于与图表内容视觉动线保持一致，缩短看图对比路径，提升信息获取效率。
<img src="https://tvision-data-1251763868.cos.ap-guangzhou.myqcloud.com/design/legend7.png">

<img src="https://tvision-data-1251763868.cos.ap-guangzhou.myqcloud.com/design/legend8.png">

## 设计建议
当图表内只有一组数据时，通常不需要显示图例，因为图例的作用是帮助用户区分不同的数据系列，当只有一组数据时，用户已经能够从图表中获取足够信息。
<img src="https://tvision-data-1251763868.cos.ap-guangzhou.myqcloud.com/design/legend9.png">

当图表的内容是地图类图表时，图例放在图表内部；当地图底色不易凸显图例内容时，图例部分额外添加一层底色。
<img src="https://tvision-data-1251763868.cos.ap-guangzhou.myqcloud.com/design/legend10.png">

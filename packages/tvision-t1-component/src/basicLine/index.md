---
category: Charts
title: BasicLine
subtitle: 基础折线图
cols: 1
type: 折线图
author: kevinchangm,luyaohe
---
适合呈现随时间而变化的数据序列，通过折线图很容易判断在一段时间范围内数据变化的趋势。

---

## API

按钮的属性说明如下：

属性 | 说明 | 类型 | 默认值
-----|-----|-----|------
title | 折线图的标题 | string | - |
dataZoom | 范围选择组件 | object | - |
legend | 图例的配置项。通过该配置项可以配置图例是否显示 | object | legend:{show:true}|
xAxis | 类目数据xAxis.data 为一个数组，如果不指定而是从 series.data 中获取| array | - |
color | 定制折线的颜色 | string[] | - | 
dataSource  | 数据列表 | array | - |
height |  图表的高度 | number | - |
unit | 定制y轴和tooltip中的单位 | string[] | - |





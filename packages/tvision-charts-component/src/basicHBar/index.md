---
category: Charts
title: BasicHBar
subtitle: 基础条状图
cols: 1
type: 柱状图
author: kevinchangm,luyaohe
---

基础柱状图，使用垂直的柱子显示类别之间的数值比较。其中一个轴表示需要对比的分类维度，另一个轴代表相应的数值

---

## API

按钮的属性说明如下：

属性 | 说明 | 类型 | 默认值
-----|-----|-----|------
title | 柱状图的标题 | string | - |
legend | 图例的配置项。通过该配置项可以配置图例是否显示 | object | legend:{show:true}|
yAxis | 类目数据yAxis.data 为一个数组，如果不指定而是从 series.data 中获取| array | - |
color | 定制图表的颜色 | string[] | - | 
dataSource  | 数据列表 | array | - |
height |  图表的高度 | number | - |
unit | 定制y轴和tooltip中的单位 | string[] | - |
grid | 定制上下左右的边距 | object | - |





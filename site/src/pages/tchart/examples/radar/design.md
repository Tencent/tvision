### 图表简介

雷达图，是一种通过雷达链来表示一组或多组数据在多维度数值大小对比的图表，又称作蜘蛛网图。早在1877年，德国科学家Georg von Mayr就已经使用了雷达图来标记天空中星团的位置。随着不断发展，雷达图已广泛应用于市场调查、产品设计等需要分析评估、综合比较的领域，以帮助用户快速进行不同维度的数据表现对比。

### 图表属性

**视觉映射：** 数据点、半径、颜色  
**分析目的：** 比较
![](https://tvision-data-1251763868.cos.ap-guangzhou.myqcloud.com/design/chart/radar/radar1.png)

### 适用场景

总的来说，雷达图适用于表现多组数据在不同维度下的对比差异，评估和展示多组数据在多个维度下的表现和优劣。受数据类型数量、维度数量的影响，不同类型的雷达图还有各自的适用范围：

|类型   |适用场景   |
| ------------ | ------------ |
|<div style="width: 16px;height:16px;background:#E37318;color:#fff;border-radius: 8px;font-size:10px;line-height:16px;text-align:center;display:inline-block">1</div> 基础线性雷达图   |适用于展示1组数据在不同维度下的对比差异。   |
|<div style="width: 16px;height:16px;background:#E37318;color:#fff;border-radius: 8px;font-size:10px;line-height:16px;text-align:center;display:inline-block">2</div> 分组线性雷达图    |适用于展示多组数据在不同维度之间的对比差异。 |

![](https://tvision-data-1251763868.cos.ap-guangzhou.myqcloud.com/design/chart/radar/radar3.png)

|类型   |适用场景   |
| ------------ | ------------ |
|<div style="width: 16px;height:16px;background:#E37318;color:#fff;border-radius: 8px;font-size:10px;line-height:16px;text-align:center;display:inline-block">1</div> 基础面性雷达图   |适用于展示1组数据在不同维度下的对比差异，样式为面性。  |
|<div style="width: 16px;height:16px;background:#E37318;color:#fff;border-radius: 8px;font-size:10px;line-height:16px;text-align:center;display:inline-block">2</div> 分组面性雷达图    |适用于展示多组数据在不同维度之间的对比差异，样式为面性。 |

![](https://tvision-data-1251763868.cos.ap-guangzhou.myqcloud.com/design/chart/radar/radar5.png)

### 不适用场景

不适合显示类别太多的数据，因为会导致雷达链互相折叠，影响可识别性。

### 使用建议

建议控制数据类型在5个以内，过多数据系列会产生覆盖和混乱，使得数据难以阅读，不建议数据类型超过5个。
![](https://tvision-data-1251763868.cos.ap-guangzhou.myqcloud.com/design/chart/radar/radar6.png)

当数据类型在3个及以上时，建议使用线性雷达图，不建议使用面积雷达图，面积雷达图在数据多的情况下会产生覆盖，不易读。
![](https://tvision-data-1251763868.cos.ap-guangzhou.myqcloud.com/design/chart/radar/radar7.png)

建议控制维度变量类型，维度过多时，坐标轴过于密集，雷达图复杂性随之增加，易读性降低
![](https://tvision-data-1251763868.cos.ap-guangzhou.myqcloud.com/design/chart/radar/radar8.png)

当维度变量少于4个时，建议使用圆形坐标，规避几何形极坐标形成带来尖锐感。
![](https://tvision-data-1251763868.cos.ap-guangzhou.myqcloud.com/design/chart/radar/radar9.png)

TVision为雷达图提供两种不同类型的tooltip，业务可根据自己的需求选择配置。
类型1. tooltip展示同一维度上不同雷达链的数据值，适合引导用户对比单一维度下不同样本的表现差异。如下左图：比较两款车型的动力性指标。
类型2. tooltip展示同一雷达链上不同维度的数据值，适合引导用户直观了解同一样本在不同维度的整体表现。如下右图：查看宝马X5在各指标上的整体表现。
![](https://tvision-data-1251763868.cos.ap-guangzhou.myqcloud.com/design/chart/radar/radar10.png)

### 相似图表

|类型   |适用场景   |
| ------------ | ------------ |
|[条形图](/tchart/bar)   |适用于比较不同类别的数值大小。当饼图的分类过多时，建议使用条形图或堆叠条形图。  |
|[柱状图](/tchart/column)   |适用于比较不同类别或分组之间的数值大小。 |

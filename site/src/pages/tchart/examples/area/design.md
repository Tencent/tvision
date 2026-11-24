### 图表简介
面积图是一种表现趋势的统计图表，它使用折线连接相邻数据点，并用颜色填充折线到坐标轴之间的区域。它与折线图非常相似，具有几乎相同的功能和特性，但是面积图在视觉上更加突出。

### 图表属性
**视觉映射：** 位置、方向、颜色  
**分析目的：** 趋势、构成、比较
![](https://tvision-data-1251763868.cos.ap-guangzhou.myqcloud.com/design/chart/area/area1.png)

### 适用场景
总的来说，面积图适用于表现连续数据随时间变化的趋势的场景。但不同类型的面积图还有各自的适用范围：

|类型   |适用场景   |
| ------------ | ------------ |
|<div style="width: 16px;height:16px;background:#E37318;color:#fff;border-radius: 8px;font-size:10px;line-height:16px;text-align:center;display:inline-block">1</div> 基础面积图   |适用于表现一组数据随时间变化的趋势。 |
|<div style="width: 16px;height:16px;background:#E37318;color:#fff;border-radius: 8px;font-size:10px;line-height:16px;text-align:center;display:inline-block">2</div> 分组面积图    |适用于对比多个随时间变化的变量。 |  

![](https://tvision-data-1251763868.cos.ap-guangzhou.myqcloud.com/design/chart/area/area3.png)

|类型   |适用场景   |
| ------------ | ------------ |
|<div style="width: 16px;height:16px;background:#E37318;color:#fff;border-radius: 8px;font-size:10px;line-height:16px;text-align:center;display:inline-block">1</div> 平滑面积图   |与基础面积图基本一致。但由于平滑曲线会弱化波动，可能造成数据失真，所以平滑面积图不适用于强调波动的数据，更适合显示整体趋势。  |
|<div style="width: 16px;height:16px;background:#E37318;color:#fff;border-radius: 8px;font-size:10px;line-height:16px;text-align:center;display:inline-block">2</div> 阶梯面积图    |适用于表现数据的突变。 |  

![](https://tvision-data-1251763868.cos.ap-guangzhou.myqcloud.com/design/chart/area/area5.png)

|类型   |适用场景   |
| ------------ | ------------ |
|<div style="width: 16px;height:16px;background:#E37318;color:#fff;border-radius: 8px;font-size:10px;line-height:16px;text-align:center;display:inline-block">1</div> 堆叠面积图   |适用于观察多个数据系列随时间变化的趋势，既能看到各数据系列的走势，又能看到整体的规模。  |
|<div style="width: 16px;height:16px;background:#E37318;color:#fff;border-radius: 8px;font-size:10px;line-height:16px;text-align:center;display:inline-block">2</div> 百分比堆叠面积图    |适用于观察细分类别在总体中的占比变化趋势。 |  

![](https://tvision-data-1251763868.cos.ap-guangzhou.myqcloud.com/design/chart/area/area7.png)

### 不适用场景
不适合显示非时间序列的数据，面积图在这种情况下没有意义。

### 使用建议
默认场景下，建议不显示数据节点，能更好的凸显数据趋势，当鼠标聚焦时再出现节点。
![](https://tvision-data-1251763868.cos.ap-guangzhou.myqcloud.com/design/chart/area/area8.png)

默认场景下，建议面积图的坐标轴刻度对齐首尾，否则容易让读者误解为有数据为空值。
![](https://tvision-data-1251763868.cos.ap-guangzhou.myqcloud.com/design/chart/area/area9.png)

建议采用一定的透明度来填充面积图区域，使重叠区域更可读。TVision提供两种填充样式：15%的透明度样式，20%到0%的渐变样式。
![](https://tvision-data-1251763868.cos.ap-guangzhou.myqcloud.com/design/chart/area/area10.png)


### 相似图表
|类型   |适用场景   |
| ------------ | ------------ |
|[面积图](/tchart/area)   |适用于表现数据随时间变化的趋势。相比折线图，面积图在折线条数较少时更具视觉冲击力。且可以堆叠，更适合观察总量和分量的变化。|
|[折线图](/tchart/line)   |适用于表现数据随时间变化的趋势。|
|[柱状图 ](/tchart/column)  |适用于比较不同类别或分组之间的数值大小。|
|[折线柱状图](/tchart/line-column)   |适用于在有限的空间内展示各类别之间多维度的数据差异。|


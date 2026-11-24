### 图表简介
折线图是一种表现趋势的统计图表，通过连接相邻数据点的折线的上升或下降来表示数值增减，也可称作线图、趋势图。

### 图表属性
**视觉映射：** 位置、方向、颜色
**分析目的：** 趋势、比较
![](https://tvision-data-1251763868.cos.ap-guangzhou.myqcloud.com/design/chart/line/line1.png)

### 适用场景
总的来说，折线图适用于表现连续数据随时间变化的趋势的场景。但不同类型的折线图还有各自的适用范围：

|类型   |适用场景   |
| ------------ | ------------ |
|<div style="width: 16px;height:16px;background:#E37318;color:#fff;border-radius: 8px;font-size:10px;line-height:16px;text-align:center;display:inline-block">1</div> 基础折线图   |适用于表现一组数据随时间变化的趋势。 |
|<div style="width: 16px;height:16px;background:#E37318;color:#fff;border-radius: 8px;font-size:10px;line-height:16px;text-align:center;display:inline-block">2</div> 分组折线图    |适用于对比多个随时间变化的变量。 |  

![](https://tvision-data-1251763868.cos.ap-guangzhou.myqcloud.com/design/chart/line/line3.png)

|类型   |适用场景   |
| ------------ | ------------ |
|<div style="width: 16px;height:16px;background:#E37318;color:#fff;border-radius: 8px;font-size:10px;line-height:16px;text-align:center;display:inline-block">3</div> 平滑折线图   |与基础折线图场景一致。但由于平滑曲线会弱化波动，可能造成数据失真，所以平滑曲线图不适用于强调波动的数据，更适合显示整体趋势。 |
|<div style="width: 16px;height:16px;background:#E37318;color:#fff;border-radius: 8px;font-size:10px;line-height:16px;text-align:center;display:inline-block">4</div> 阶梯折线图    |适用于表现数据的突变。 |  

![](https://tvision-data-1251763868.cos.ap-guangzhou.myqcloud.com/design/chart/line/line5.png)

|类型   |适用场景   |
| ------------ | ------------ |
|<div style="width: 16px;height:16px;background:#E37318;color:#fff;border-radius: 8px;font-size:10px;line-height:16px;text-align:center;display:inline-block">5</div> 双轴折线图   |适用于对比多个随时间变化的变量，比较不同尺度下的趋势变化。  |  

![](https://tvision-data-1251763868.cos.ap-guangzhou.myqcloud.com/design/chart/line/line7.png)

### 不适用场景
不适合显示非时间序列的数据，折线图在这种情况下没有意义。

### 使用建议
默认场景下，建议折线图的坐标轴刻度对齐首尾，否则容易让读者误解为有数据为空值。
![](https://tvision-data-1251763868.cos.ap-guangzhou.myqcloud.com/design/chart/line/line8.png)

当需要展示预测数据时，建议采用虚线绘制预测数据，与实际数据做出区分。
![](https://tvision-data-1251763868.cos.ap-guangzhou.myqcloud.com/design/chart/line/line9.png)

可在折线图中添加辅助线，帮助读者理解数据。TVision提供了参考线、阈值线、标识线等多种辅助线。
- 参考线，用于提示参考信息，常见参考值包括平均值、中位数等。
- 阈值线，用于提示风险水平，预警数据是否超出某阈值。
- 标识线，用于标识出重要数据（如峰值）。

![](https://tvision-data-1251763868.cos.ap-guangzhou.myqcloud.com/design/chart/line/line10.png) 

在数据密集场景，建议折线采用1px线粗，因为线条过粗会导致数据点不明显，从而影响数据的可读性。或应用缩略轴控件，让用户一次只关注局部放大的数据。
![](https://tvision-data-1251763868.cos.ap-guangzhou.myqcloud.com/design/chart/line/line11.png)

当折线数量较多超过10条时，可考虑默认高亮最重要的数据，让用户集中注意力，减少混乱。
![](https://tvision-data-1251763868.cos.ap-guangzhou.myqcloud.com/design/chart/line/line12.png)

在极端场景下，仅有一组数据时，建议显示完整节点，更易阅读。
![](https://tvision-data-1251763868.cos.ap-guangzhou.myqcloud.com/design/chart/line/line13.png)

当需要在折线图中显示标签时，建议优先考虑显示重点数据的标签，如波峰数据、波谷数据、某条重点关注数据，避免标签太多发生重叠并干扰阅读。
![](https://tvision-data-1251763868.cos.ap-guangzhou.myqcloud.com/design/chart/line/line14.png)

谨慎使用双轴折线图。若需使用，建议显示Y轴坐标轴标题，并加大两个Y轴的视觉差异。
![](https://tvision-data-1251763868.cos.ap-guangzhou.myqcloud.com/design/chart/line/line15.png)

### 相似图表
|类型   |适用场景   |
| ------------ | ------------ |
|[折线图](/tchart/line)   |适用于表现数据随时间变化的趋势。|
|[面积图](/tchart/area)   |相比折线图，面积图在折线条数较少时更具视觉冲击力。并且面积图可以堆叠，更适合观察总量和分量的变化。|
|[柱状图 ](/tchart/column)  |适用于比较不同类别或分组之间的数值大小。|
|[折线柱状图](/tchart/line-column)   |适用于在有限的空间内展示各类别之间多维度的数据差异。|

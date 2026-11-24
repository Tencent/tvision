### 图表简介
饼图是一种通过扇形角度来表示数值大小的统计图表，用于表现分类的占比情况。

### 图表属性
**视觉映射：** 弧长、角度、颜色  
**分析目的：** 构成、占比、比较
![](https://tvision-data-1251763868.cos.ap-guangzhou.myqcloud.com/design/chart/pie/pie1.png)

### 适用场景
总的来说，饼图适用于表现分类的占比情况，如强调各分类间的比例关系，或突出某个分类在整体中占比。但不同类型的饼图还有各自的适用范围：

|类型   |适用场景   |
| ------------ | ------------ |
|<div style="width: 16px;height:16px;background:#E37318;color:#fff;border-radius: 8px;font-size:10px;line-height:16px;text-align:center;display:inline-block">1</div> 基础饼图   |适用于表现部分分类在总体中的所占比例，或对比不同类别的占比差异。   |
|<div style="width: 16px;height:16px;background:#E37318;color:#fff;border-radius: 8px;font-size:10px;line-height:16px;text-align:center;display:inline-block">2</div> 复合饼图    |适用于展示多个分类间的比例关系，以及其中某个主要分类的占比情况。 |  

![](https://tvision-data-1251763868.cos.ap-guangzhou.myqcloud.com/design/chart/pie/pie3.png)

### 不适用场景
不适合显示类别太多的数据，因为会导致饼图中的部分扇形占比太小、难以识别。  
不适合比例太接近的数据，因为过于接近的角度、弧长会增加数据比较的难度。

### 使用建议
建议饼图的数据呈现，按照以 12 点钟方向为起点，从大到小的顺序顺时针进行排列，更符合视线动向和阅读习惯。不建议以非线性顺序呈现。
![](https://tvision-data-1251763868.cos.ap-guangzhou.myqcloud.com/design/chart/pie/pie4.png)

当饼图的分类较多时，建议在饼图上直接显示标签，帮助用户更高效地理解每个分类的含义。
![](https://tvision-data-1251763868.cos.ap-guangzhou.myqcloud.com/design/chart/pie/pie5.png)

当饼图的标签名称较长时，建议使用标签的蜘蛛布局，有效利用空间，排列更整齐，提升标签的可读性和美观性。
![](https://tvision-data-1251763868.cos.ap-guangzhou.myqcloud.com/design/chart/pie/pie6.png)

当饼图中分类过多，或包含比例极小的数据项时，建议合并小数据项并在tooltip中进行展示。有两种合并逻辑可供选择，一是当分类数超过 n 时进行合并（n值可自定义），二是当数据项的占比小于 m% 时进行合并（m值可自定义）。TVision的默认设置是将占比小于1%的数据项合并为“其他”进行展示。
![](https://tvision-data-1251763868.cos.ap-guangzhou.myqcloud.com/design/chart/pie/pie7.png)

通常情况下，推荐使用基础饼图，因为异形饼图的半径差异容易造成数据理解偏差。异形饼图通常用于运营场景，强调视觉效果和新颖感，但图表的严谨程度较低。
![](https://tvision-data-1251763868.cos.ap-guangzhou.myqcloud.com/design/chart/pie/pie8.png)

饼图的相邻区域间是否添加分隔线，可根据业务自身特点、数据情况、设计风格做出选择。分隔线有助于更加明确地划分区域，不仅仅依赖于颜色区分。但分隔线不宜太粗，尤其在分类较多的情况下，过粗的分隔线会挤压扇形区域而导致数据误读。TVision建议在分类较少的情况下，使用1px的分隔线。
![](https://tvision-data-1251763868.cos.ap-guangzhou.myqcloud.com/design/chart/pie/pie9.png)

### 相似图表
|类型   |适用场景   |
| ------------ | ------------ |
|[饼图](/tchart/pie)   |适用于表现分类的占比情况。  |
|[环图](/tchart/ring)   |适用于表现分类的占比情况。一般可与饼图通用，但环图的内部空间更易利用于展示信息。 |
|[玫瑰图](/tchart/rose)   |适用于对比不同分类的数值大小。在形态上与饼图、环图近似，但本质上是极坐标柱状图。  |
|[柱状图 ](/tchart/column)    |适用于比较不同类别的数值大小。当饼图的数值大小接近时，建议使用柱状图。 |
|[条形图](/tchart/bar)   |适用于比较不同类别的数值大小。当饼图的分类过多时，建议使用条形图。 |
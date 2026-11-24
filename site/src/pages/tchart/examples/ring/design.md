### 图表简介
环图是一种在饼图基础上将中心区域挖空呈现环状的统计图表，也可称作甜甜圈图。它与饼图非常相似，具有几乎相同的功能和特性，但环图中间空心的部分更易利用来显示信息。

### 图表属性
**视觉映射：** 弧长、颜色  
**分析目的：** 构成、占比、比较
![](https://tvision-data-1251763868.cos.ap-guangzhou.myqcloud.com/design/chart/ring/ring1.png)

### 适用场景
总的来说，环图适用于表现分类的占比情况，如强调各分类间的比例关系，或突出某个分类在整体中占比。但不同类型的环图还有各自的适用范围：

|类型   |适用场景   |
| ------------ | ------------ |
|<div style="width: 16px;height:16px;background:#E37318;color:#fff;border-radius: 8px;font-size:10px;line-height:16px;text-align:center;display:inline-block">1</div> 基础环图   |适用于表现部分分类在总体中的所占比例，或对比不同类别的占比差异。   |
|<div style="width: 16px;height:16px;background:#E37318;color:#fff;border-radius: 8px;font-size:10px;line-height:16px;text-align:center;display:inline-block">2</div> 文本环图    |空心区域显示文本信息的环图，文本信息常用于展示图表标题。 |
|<div style="width: 16px;height:16px;background:#E37318;color:#fff;border-radius: 8px;font-size:10px;line-height:16px;text-align:center;display:inline-block">3</div> 数值环图    |空心区域显示数值信息的环图，数值信息常用于展示数据总量或某一部分分量。 |

![](https://tvision-data-1251763868.cos.ap-guangzhou.myqcloud.com/design/chart/ring/ring3.png)

### 不适用场景
不适合显示类别太多的数据，因为会导致环图中的部分圆环占比太小、难以识别。  
不适合比例太接近的数据，因为过于接近的角度、弧长会增加数据比较的难度。

### 使用建议
建议环图的数据呈现，按照以 12 点钟方向为起点，从大到小的顺序顺时针进行排列，更符合视线动向和阅读习惯。不建议以非线性顺序呈现。
![](https://tvision-data-1251763868.cos.ap-guangzhou.myqcloud.com/design/chart/ring/ring4.png)

当环图的分类较多时，建议在环图上直接显示标签，帮助用户更高效地理解每个分类的含义。
![](https://tvision-data-1251763868.cos.ap-guangzhou.myqcloud.com/design/chart/ring/ring5.png)

当环图的标签名称较长时，建议使用标签的蜘蛛布局，有效利用空间，排列更整齐，提升标签的可读性和美观性。
![](https://tvision-data-1251763868.cos.ap-guangzhou.myqcloud.com/design/chart/ring/ring6.png)

当饼图中分类过多，或者包含比例极小的数据项时，建议合并这些小数据项并在tooltip中进行展示。有两种合并逻辑可供选择，一种是当分类数超过 n 时进行合并（n值可自定义），另一种是当数据项的占比小于 m% 时进行合并（m值可自定义）。TVision的默认设置是将占比小于1%的数据项合并为“其他”进行展示。
![](https://tvision-data-1251763868.cos.ap-guangzhou.myqcloud.com/design/chart/ring/ring7.png)

环图的相邻区域间是否添加分隔线，可根据业务自身特点、数据情况、设计风格做出选择。分隔线有助于更加明确地划分区域，不仅仅依赖于颜色区分。但分隔线不宜太粗，尤其在分类较多的情况下，过粗的分隔线会挤压扇形区域而导致数据误读。TVision建议在分类较少的情况下，使用1px的分隔线。
![](https://tvision-data-1251763868.cos.ap-guangzhou.myqcloud.com/design/chart/ring/ring8.png)

### 相似图表
|类型   |适用场景   |
| ------------ | ------------ |
|[环图](/tchart/ring)    |适用于表现分类的占比情况。环图的内部空间更易利用于展示信息。  |
|[饼图](/tchart/pie)     |适用于表现分类的占比情况。一般可与环图通用。 |
|[玫瑰图](/tchart/rose)   |适用于对比不同分类的数值大小。在形态上与饼图、环图近似，但本质上是极坐标柱状图。  |
|[柱状图 ](/tchart/column)    |适用于比较不同类别的数值大小。当饼图的数值大小接近时，建议使用柱状图。 |
|[条形图](/tchart/bar)   |适用于比较不同类别的数值大小。当饼图的分类过多时，建议使用条形图。 |



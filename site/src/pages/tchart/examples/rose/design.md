### 图表简介
玫瑰图，是一种用半径长度来表示数值大小的统计图表，又称作南丁格尔玫瑰图。它的历史可以追溯到1914年，第一次由弗洛伦斯·南丁格尔（Florence Nightingale）使用，以帮助表达疾病和伤亡统计数据。玫瑰图本质上是极坐标柱状图，用于对比不同分类的数值大小。

### 图表属性
**视觉映射：** 半径长度、颜色  
**分析目的：** 比较
![](https://tvision-data-1251763868.cos.ap-guangzhou.myqcloud.com/design/chart/rose/rose1.png)

### 适用场景
本质上来说，玫瑰图其实是极坐标柱状图，因此它适用于比较不同类别的数值大小。
- 由于玫瑰图在视觉上易将数据的比例差异夸大（由于面积和半径间是平方关系），因此玫瑰图更适合展示原本差异小的数据。
- 相比柱状图，由于圆形有周期的特性，所以玫瑰图也适用于表示一个周期内的时间概念，比如星期、月份。
以下两种类型的玫瑰图，适用场景基本一致，仅视觉样式存在差异。

|类型   |适用场景   |
| ------------ | ------------ |
|<div style="width: 16px;height:16px;background:#E37318;color:#fff;border-radius: 8px;font-size:10px;line-height:16px;text-align:center;display:inline-block">1</div> 基础玫瑰图   |适用于比较不同类别的数值大小。   |
|<div style="width: 16px;height:16px;background:#E37318;color:#fff;border-radius: 8px;font-size:10px;line-height:16px;text-align:center;display:inline-block">2</div> 环形玫瑰图    |适用于比较不同类别的数值大小。与基础玫瑰图用法一致，仅为视觉差异。 |

### 不适用场景
不适合显示类别太少的数据，例如仅包含2类的数据，难于对比，且形状不美观。  
不适合需要精确对比的数据，玫瑰图在视觉上容易将数据的比例差异夸大，因此不适合追求精确的场景。

### 使用建议
玫瑰图的各扇形角度需保持一致，因为玫瑰图是用扇形的半径表示数据的大小，不同于饼图用角度表现数值或占比。
![](https://tvision-data-1251763868.cos.ap-guangzhou.myqcloud.com/design/chart/rose/rose3.png)

在需要快速比较数据大小的场景，建议将数据进行升序或降序处理，避免数据类目较多或数据间差异较小时难以精确比较。
![](https://tvision-data-1251763868.cos.ap-guangzhou.myqcloud.com/design/chart/rose/rose4.png)

当分类较少时，也可以使用扇形玫瑰图，能让图形丰满并节省空间。
![](https://tvision-data-1251763868.cos.ap-guangzhou.myqcloud.com/design/chart/rose/rose5.png)

玫瑰图的相邻区域间是否添加分隔线，可根据业务自身特点、数据情况、设计风格做出选择。分隔线有助于更加明确地划分区域，不仅仅依赖于颜色区分。但分隔线不宜太粗，尤其在分类较多的情况下，过粗的分隔线会挤压扇形区域而导致数据误读。TVision建议在分类较少的情况下，使用1px的分隔线。
![](https://tvision-data-1251763868.cos.ap-guangzhou.myqcloud.com/design/chart/rose/rose6.png)

### 相似图表
|类型   |适用场景   |
| ------------ | ------------ |
|[玫瑰图](/tchart/rose)   |适用于比较不同类别的数值大小。当数据差异较小且分类较多时，建议使用玫瑰图。  |
|[饼图](/tchart/pie)   |适用于用于表现分类的占比情况。不适合类型类型太多的数据。 |
|[柱状图](/tchart/column)    |适用于比较不同类别的数值大小。当需要精确对比时，建议使用柱状图。  |
|[条形图](/tchart/bar)   |适用于比较不同类别的数值大小。当数据大小差异较大时，建议使用条形图。   |



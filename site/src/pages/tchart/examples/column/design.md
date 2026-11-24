### 图表简介
柱状图是一种使用垂直矩形的高度来表示数值大小的统计图表，也可称作垂直条形图、列图。

### 图表属性
**视觉映射：** 长度、颜色、位置  
**分析目的：** 比较、排名
<img src="https://tvision-data-1251763868.cos.ap-guangzhou.myqcloud.com/design/chart/column/column1.png">

### 适用场景
总的来说，柱状图适用于比较不同类别或分组之间的数值大小的场景。但不同类型的柱状图还有各自的适用范围：
<img src="https://tvision-data-1251763868.cos.ap-guangzhou.myqcloud.com/design/chart/column/column2.png">

<img src="https://tvision-data-1251763868.cos.ap-guangzhou.myqcloud.com/design/chart/column/column3.png">

<img src="https://tvision-data-1251763868.cos.ap-guangzhou.myqcloud.com/design/chart/column/column4.png">

<img src="https://tvision-data-1251763868.cos.ap-guangzhou.myqcloud.com/design/chart/column/column5.png">

<img src="https://tvision-data-1251763868.cos.ap-guangzhou.myqcloud.com/design/chart/column/column6.png">

<img src="https://tvision-data-1251763868.cos.ap-guangzhou.myqcloud.com/design/chart/column/column7.png">

### 不适用场景
不适合显示连续数据和多维数据。  
不适合显示类别太多的数据，因为会让图表变得复杂而难以阅读。

### 使用建议
建议使用零基线为坐标轴起点来准确表示数据。不建议将基线设置为零以外的数字，容易歪曲数据，夸大数据差异。
<img src="https://tvision-data-1251763868.cos.ap-guangzhou.myqcloud.com/design/chart/column/column8.png">

建议采用适当的柱宽承载数据，过小或过大的柱宽都容易分散用户的注意力。推荐柱宽=30~60%网格宽度，当然不同的柱宽也可以成为一种设计风格。TVision 默认柱宽=40%网格宽度，且最大柱宽=120px，最小柱宽=1px。
<img src="https://tvision-data-1251763868.cos.ap-guangzhou.myqcloud.com/design/chart/column/column9.png">

建议每两个分组之间的间距要大于组内不同系列之间的间距，以免造成视觉的错误归类。TVision 默认一组柱宽=60%网格宽，组内间距=1px。
<img src="https://tvision-data-1251763868.cos.ap-guangzhou.myqcloud.com/design/chart/column/column10.png">

分组柱状图、堆叠柱状图，建议采用 定性色板，提高类别之间的辨识度和读图效率。不建议采用 连续色板，除非类别之间有数据量的比例关系。
<img src="https://tvision-data-1251763868.cos.ap-guangzhou.myqcloud.com/design/chart/column/column11.png">

基础柱状图、区间柱状图，建议采用单一颜色来表示同一维度的分类。不建议添加纯装饰性颜色，不明确的颜色含义容易造成干扰。
<img src="https://tvision-data-1251763868.cos.ap-guangzhou.myqcloud.com/design/chart/column/column12.png">

当需要强调某个数据时，建议使用 强调色、语义色 等方式来进行突出，或弱化无需强调的数据。
<img src="https://tvision-data-1251763868.cos.ap-guangzhou.myqcloud.com/design/chart/column/column13.png">

用需要表示预测数据时，建议采用虚线或同一色相的浅色阶进行使用。
<img src="https://tvision-data-1251763868.cos.ap-guangzhou.myqcloud.com/design/chart/column/column14.png">

### 相似图表
|类型   |适用场景   |
| ------------ | ------------ |
|[柱状图 ](/tchart/column)    |适用于比较不同类别或分组之间的数值大小。   |
|[条形图](/tchart/bar)   |适用于比较不同类别或分组之间的数值大小。一般可与柱状图通用，当指标名较长时推荐使用条形图，扩展性更强。   |
|[瀑布图](/tchart/waterfall)    |适用于表现两个数据点之间构成、变化的过程。   |
|直方图   |适用于表现数据的分布情况。   |


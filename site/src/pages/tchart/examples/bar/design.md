### 图表简介
条形图是一种使用水平矩形的长度来表示数值大小的统计图表，也可称作水平柱状图、横向柱状图。

### 图表属性
**视觉映射：** 长度、颜色、位置  
**分析目的：** 比较、排名
![](https://tvision-data-1251763868.cos.ap-guangzhou.myqcloud.com/design/chart/bar/bar1.png)

### 适用场景
总的来说，条形图适用于比较不同类别或分组之间的数值大小的场景。但不同类型的条形图还有各自的适用范围：

|类型   |适用场景   |
| ------------ | ------------ |
|<div style="width: 16px;height:16px;background:#E37318;color:#fff;border-radius: 8px;font-size:8px;line-height:16px;text-align:center;display:inline-block">1</div> 基础条形图   |适用于比较只有一个分类变量的一组数据。 |
|<div style="width: 16px;height:16px;background:#E37318;color:#fff;border-radius: 8px;font-size:8px;line-height:16px;text-align:center;display:inline-block">2</div> 分组条形图    |适用于比较包含相同类别的多个分组的数据。 |

![](https://tvision-data-1251763868.cos.ap-guangzhou.myqcloud.com/design/chart/bar/bar2.png)

|类型   |适用场景   |
| ------------ | ------------ |
|<div style="width: 16px;height:16px;background:#E37318;color:#fff;border-radius: 8px;font-size:8px;line-height:16px;text-align:center;display:inline-block">3</div> 堆叠条形图   |适用于比较不同类别间的数据总量，并显示每个类别内部的各部分数据占比。 |
|<div style="width: 16px;height:16px;background:#E37318;color:#fff;border-radius: 8px;font-size:8px;line-height:16px;text-align:center;display:inline-block">4</div> 百分比堆叠条形图    |适用于观察每个类别内部的各部分的占比关系，及其变化趋势。不适于比较绝对数量。 |

![](https://tvision-data-1251763868.cos.ap-guangzhou.myqcloud.com/design/chart/bar/bar3.png)

|类型   |适用场景   |
| ------------ | ------------ |
|<div style="width: 16px;height:16px;background:#E37318;color:#fff;border-radius: 8px;font-size:8px;line-height:16px;text-align:center;display:inline-block">5</div> 双向条形图   |适用于对比相反含义的两组数据。 |
|<div style="width: 16px;height:16px;background:#E37318;color:#fff;border-radius: 8px;font-size:8px;line-height:16px;text-align:center;display:inline-block">6</div> 区间条形图    |适用于比较各类别数据的变化范围和分布差异，常见于甘特图。 |

![](https://tvision-data-1251763868.cos.ap-guangzhou.myqcloud.com/design/chart/bar/bar4.png)

### 不适用场景
不适合显示连续数据和多维数据。  
不适合显示类别太多的数据，因为会让图表变得复杂而难以阅读。

### 使用建议
建议使用零基线为坐标轴起点来准确表示数据。不建议将基线设置为零以外的数字，容易歪曲数据，夸大数据差异。
![](https://tvision-data-1251763868.cos.ap-guangzhou.myqcloud.com/design/chart/bar/bar5.png)

在大多数情况下，按照升序或者降序排列数据能有效提升阅读效率，更好突出重点数据。
![](https://tvision-data-1251763868.cos.ap-guangzhou.myqcloud.com/design/chart/bar/bar6.png)

但如果y轴标签包含日期、年龄段等特定顺序的数据，如“周一、周二、周三…”或“0-13岁、14-25岁、26-50岁…”等，则建议按顺序排列。
![](https://tvision-data-1251763868.cos.ap-guangzhou.myqcloud.com/design/chart/bar/bar7.png)

分组条形图、堆叠条形图，建议采用 定性色板，提高类别之间的辨识度和读图效率。不建议采用 连续色板，除非类别之间有数据量的比例关系。
![](https://tvision-data-1251763868.cos.ap-guangzhou.myqcloud.com/design/chart/bar/bar8.png)

基础条形图、区间条形图，建议采用单一颜色来表示同一维度的分类。不建议添加纯装饰性颜色，不明确的颜色含义容易造成干扰。
![](https://tvision-data-1251763868.cos.ap-guangzhou.myqcloud.com/design/chart/bar/bar9.png)

当需要强调某个数据时，建议使用 强调色、语义色 等方式来进行突出，或弱化无需强调的数据。
![](https://tvision-data-1251763868.cos.ap-guangzhou.myqcloud.com/design/chart/bar/bar10.png)

在一些场景下，基础条形图可以省略坐标轴，直接展示柱形和数据标签，提高信息获取效率。此时通常直接显示出标签。
![](https://tvision-data-1251763868.cos.ap-guangzhou.myqcloud.com/design/chart/bar/bar11.png)

### 相似图表
|类型   |适用场景   |
| ------------ | ------------ |
|[条形图](/tchart/bar)   |适用于比较不同类别或分组之间的数值大小。一般可与柱状图通用，当指标名较长时推荐使用条形图，扩展性更强。   |
|[柱状图 ](/tchart/column)    |适用于比较不同类别或分组之间的数值大小。   |
|[水平瀑布图](/tchart/waterfall)   |适用于表现两个数据点之间构成、变化的过程。   |



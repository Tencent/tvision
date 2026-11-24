### 图表简介
瀑布图，是一种采用多列的矩形来表示数值随时间或类别变化的图表，因其形状像瀑布而得名，也被称为飞行砖块图。在金融领域，它通常被称为桥图。麦肯锡公司使用瀑布图作为工具，帮助客户了解项目内部的收益和成本结构，使其在商业数据的可视化中流行起来。

### 图表属性
**视觉映射：** 长度、颜色  
**分析目的：** 构成、比较
![](https://tvision-data-1251763868.cos.ap-guangzhou.myqcloud.com/design/chart/waterfall/waterfall1.png)

### 适用场景
总的来说，瀑布图适用于表现数据之间的数量变化关系，适用于查看整体变化的场景。但不同类型的瀑布图还有各自的适用范围：
![](https://tvision-data-1251763868.cos.ap-guangzhou.myqcloud.com/design/chart/waterfall/waterfall2.png)

![](https://tvision-data-1251763868.cos.ap-guangzhou.myqcloud.com/design/chart/waterfall/waterfall3.png)

从样式上进行分类，不同类型的瀑布图的适用范围：
![](https://tvision-data-1251763868.cos.ap-guangzhou.myqcloud.com/design/chart/waterfall/waterfall4.png)

![](https://tvision-data-1251763868.cos.ap-guangzhou.myqcloud.com/design/chart/waterfall/waterfall5.png)

### 使用建议
在变化瀑布图中，为了更好的跟踪数值从始至终的变动，表现数据之间的关联，建议在瀑布图柱形之间添加连接线，能辅助用户更清晰的观察变化。
![](https://tvision-data-1251763868.cos.ap-guangzhou.myqcloud.com/design/chart/waterfall/waterfall6.png)

在变化瀑布图中，建议采用颜色快速区分数据正负，可采用红色、绿色分别表示增加、减少，采用 品牌色 或 中性色 表示起始值。不建议添加纯装饰性颜色，容易造成干扰。
![](https://tvision-data-1251763868.cos.ap-guangzhou.myqcloud.com/design/chart/waterfall/waterfall7.png)

建议瀑布图的Tooltip展示当前指标的绝对数值，不建议展示数值区间。与区间柱状图不一样的是，此时关注的是变化而非范围。
![](https://tvision-data-1251763868.cos.ap-guangzhou.myqcloud.com/design/chart/waterfall/waterfall8.png)

当变化指标非常多且画布区域较小时，可以通过添加坐标轴斑马纹，强化轴标签和图形之间的对应关系，提高可读性。
![](https://tvision-data-1251763868.cos.ap-guangzhou.myqcloud.com/design/chart/waterfall/waterfall9.png)

### 相似图表
|类型   |适用场景   |
| ------------ | ------------ |
|[瀑布图](/tchart/waterfall)   |适用于表现数据之间的数量变化关系。   |
|区间柱状图  |适用于对比各分类的数据范围分布差异。   |
|[基础柱状图](/tchart/chart/column#基础柱状图)   |适用于比较只有一个分类变量的一组数据。   |
|直方图   |适用于表现数据的分布情况。   |


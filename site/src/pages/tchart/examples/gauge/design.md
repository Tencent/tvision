### 图表简介
仪表盘，是一种模拟驾驶室指示仪表的可视化方式，通常采用圆形盘面，并用刻度线、指针、文字等元素来显示指标的数值、进度、状态。仪表盘的历史可以追溯到19世纪早期，最初在船舶和飞机导航等领域应用，现在已广泛应用于各类监测和控制中。

### 图表属性
**视觉映射：** 弧长、角度、颜色  
**分析目的：** 占比、比较
![](https://tvision-data-1251763868.cos.ap-guangzhou.myqcloud.com/design/chart/Gauge/Gauge1.png)

### 适用场景
总的来说，仪表盘适用于在报告中显示关键业务指标的数值、进度，帮助用户快速理解指标的完成状态。但不同类型的仪表盘还有各自的适用范围：

|类型   |适用场景   |
| ------------ | ------------ |
|<div style="width: 16px;height:16px;background:#E37318;color:#fff;border-radius: 8px;font-size:10px;line-height:16px;text-align:center;display:inline-block">1</div> 数值仪表盘   |直接展示数值并用颜色标识状态的仪表盘，适用于需要准确读数的场景。 |
|<div style="width: 16px;height:16px;background:#E37318;color:#fff;border-radius: 8px;font-size:10px;line-height:16px;text-align:center;display:inline-block">2</div> 指针仪表盘    |用指针指示当前数值并用颜色标识状态的仪表盘，适用于关注数值处于何种位置或当前进度的场景。 |
|<div style="width: 16px;height:16px;background:#E37318;color:#fff;border-radius: 8px;font-size:10px;line-height:16px;text-align:center;display:inline-block">2</div> 阈值仪表盘    |在指示器上用颜色划分阈值和状态类别的仪表盘，适用于关注数值处于何种范围或当前状态的场景。 |

![](https://tvision-data-1251763868.cos.ap-guangzhou.myqcloud.com/design/chart/Gauge/Gauge2.png)

### 使用建议
仪表盘是一种拟物类图表，圆形、半圆形居多，可以更好地表述数据的同时，节省界面。仪表盘的向下开口的角度建议在 90°-180° 之间，根据所放的内容自行调整粗细和角度
![](https://tvision-data-1251763868.cos.ap-guangzhou.myqcloud.com/design/chart/Gauge/Gauge3.png)

在监控场景，可设置阈值，并采用 语义色板 帮助用户更快发现异常。
![](https://tvision-data-1251763868.cos.ap-guangzhou.myqcloud.com/design/chart/Gauge/Gauge4.png)

### 相似图表
|类型   |适用场景   |
| ------------ | ------------ |
|条形图   |适用于比较不同类别或分组之间的数值大小。一般可与柱状图通用，当指标名较长时推荐使用条形图，扩展性更强。|
|桑基图   |桑基图可以描述一级或多级关系，适用于表现流程中的顺序、流向和流量变化关系。|

---
title: VisualMap 视觉映射组件
isApi: true
---

## visualMap

• `可选`  **VisualMapOption**: `Object`[]

数据映射组件。
这是一种帮助图表展示数据范围的可视化组件。它可以以颜色等视觉通道的形式呈现数据的分布情况，便于用户直观地观察数据的大小、变化趋势及密度等信息。

具体来说，visualMap 将数据的取值范围映射到可定义的视觉属性上，如颜色等，并绘制相应的图例，用户可以通过图例上的交互手段来控制数据的筛选和显示。比如，在地图上使用 visualMap 可以将省份的GDP值映射到不同的颜色上，数据越高的省份将呈现出深色，从而直观地体现出各省份GDP值的分布情况。

`visualMap` 支持两种类型的展示，会自动根据传入的配置字段来进行区分：
- `PiecewiseVisualMap`，分段型数据映射
- `ContinuousVisualMap`，连续型数据映射

分段型 visualMap（PiecewiseVisualMap）可以将数据分成多个离散区域，每个区域对应一种颜色以及数据值的范围。分段型 visualMap 通常适用于以下场景：
- 数据值分布不均匀，需要在不同数据区间内使用不同的颜色表达。比如，在地图上展示不同城市的人口密度范围，使用分段型 visualMap 可以让用户更加直观地观察到人口密度的变化趋势，更好地理解不同区域之间的差异。
- 数据存在峰值或极端值，需要高亮区分。比如，在某个地区的房价中，存在少部分房价非常高的房屋，使用分段型 visualMap 可以将这些房屋在地图上标记出来，让用户更容易地寻找到相应的房源。
- 数据值的意义不同，需要分类标记。比如，在某个地区的餐厅评分中，4分以下表示较差，4~4.5分表示中等，4.5分以上表示较好，使用分段型 visualMap 可以为不同的评分段落设置不同的颜色，让用户更清晰地了解不同评分段落的含义。

简单来说，分段型 visualMap 组件可以为数据提供更加详尽的视觉呈现以及更好的分析功能，方便用户分辨、比较、分析数据，是数据可视化中非常重要的一种组件。

连续型 visualMap（ContinuousVisualMap）通常适用于以下场景：
- 数据值呈现连续变化，需要使用渐变的颜色或大小。例如，在地图上展示国家的人均 GDP 或者气温等连续的数值数据。
- 数据值分布在一个较大的范围内，并且需要关注不同值之间的变化趋势。例如，在股票市场中，需要通过不断变化的股票价格表示市场热度的高低。
- 数据值的变化频率较高，需要随时关注不同时间点的数据变化情况。例如，在展示运动员的心率变化过程时，可以使用连续型 visualMap 来呈现其心率变化的趋势。
- 想要强调相对数值的大小，连续型 visualMap 可以通过色阶的形式在颜色映射中体现数值差异。例如，在地图上展示各省市的人口增长率时，可以使用连续型 visualMap 来突出不同省市之间人口增长率的差异。

总之，连续型 visualMap 适用于数值型数据呈现，可以帮助用户更好地理解数据的数值大小及变化趋势等信息，是数据可视化中常用的一种组件。

___

## PiecewiseVisualMap

分段型数据映射配置。

### PiecewiseVisualMap.pieces

• **pieces**: `Object`[]

分段区间的配置。

**`样例`**

```js
visualMap: {
 top: 50,
   right: 10,
   pieces: [
     {
       gt: 0,
       lte: 50,
       label: '<50',
       color: '#93CE07'
     }, {
       gt: 50,
       lte: 100,
       label: '<100',
       color: '#FBDB0F'
     }, {
       gt: 100,
       lte: 150,
       label: '<150',
       color: '#FC7D02'
     }
   ]
}
```

___

分段型数据映射的区间配置。

#### PiecewiseVisualMap.pieces.color

• **color**: `string`

当前区间的数据颜色

___

#### PiecewiseVisualMap.pieces.gt

• **gt**: `number`

当前区间的左边界值。
`gt` 表示大于，也就是开区间，即不包含该数值。

___

#### PiecewiseVisualMap.pieces.label

• **label**: `string`

当前区间标签名

___

#### PiecewiseVisualMap.pieces.lte

• `可选` **lte**: `number`

当前区间的右边界值。
`lte` 表示小于或等于，也就是闭区间，即包含该数值。

___

### PiecewiseVisualMap.right

• `可选` **right**: `number`

组件距离容器右边界的值。

___

### PiecewiseVisualMap.top

• `可选` **top**: `number`

组件距离容器上边界的值。

___

## ContinuousVisualMap

连续型视觉映射配置

### ContinuousVisualMap.inRange

• **inRange**: `Object`

区间颜色配置。
支持多个颜色，第一个为最小值颜色，最后一个为最大值颜色。可以根据配置的区间颜色自动划分精确到数据维度的颜色。

___

#### ContinuousVisualMap.inRange.color

• **inRange**: `Object`

区间颜色配置。

___

### ContinuousVisualMap.max

• **max**: `number`

整体区间的最大值

___

### ContinuousVisualMap.min

• **min**: `number`

整体区间的最小值

___

### ContinuousVisualMap.text

• **text**: `string`[]

整体区间两端的标签名。
第一个为最大值标签，第二个为最小值标签。



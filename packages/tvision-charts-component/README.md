# TCharts 图表的 React 封装

> 当前为兼容版本，未来会逐步升级为 tvision-charts-react，此包会被废弃，请谨慎使用。

## 产品架构图

```text
原生 JavaScript / TypeScript · React 组件 · Vue 3 组件
    ↓
组件／接口层  统一图表对象、声明式配置、图表 API
    ↓
原子组件层    数据展示组件、坐标轴、图例、Tooltip
    ↓
渲染层        Canvas 分层渲染、局部重绘、Flex 布局
    ↓
功能组件层    事件、动画、辅助线
    ↓
基础能力层    文本处理、工具类、接口与对象定义、图自动布局
```

## 文档 & 示例

- [项目主页](https://github.com/Tencent/tvision)
- [贡献指南](../../CONTRIBUTING.md)
- [License](../../LICENSE)

<!--<ComponentTOC>-->

- 折线图
  - [x] [BasicLine](./src/basicLine) - 折线图
- 柱状图
  - [x] [BasicBar](./src/basicBar) - 柱状图
- 磁盘分区图
  - [x] [BasicHBar](./src/diskPart) - 磁盘分区图
- 漏斗图
  - [x] [BasicFunnel](./src/basicFunnel) - 漏斗图
- 饼图
  - [x] [BasicPie](./src/basicPie) - 饼图
- 仪表盘
  - [x] [BasicGauge](./src/basicGauge) - 仪表盘
- 统计数字
  - [x] [BasicStat](./src/basicStat) - 统计数字
- 热力图
  - [x] [BasicHeatMap](./src/basicHeatMap) - 热力图
- 水球图
  - [x] [LiquidFillChart](./src/liquidFillChart) - 水球图
- 雷达图
  - [x] [RadarChart](./src/radarChart) - 雷达图
- 拓扑图
  - [x] [BasicTopo](./src/basicTopo) - 拓扑图
- 地图
  - [x] [BasicMap](./src/basicMap) - 地图
- 桑基图
  - [x] [BasicSankey](./src/basicSankey) - 桑基图
- 火焰图
  - [x] [BasicFlame](./src/basicFlame) - 火焰图
- 词云
  - [x] [Wordcloud](./src/wordcloud) - 词云

<!--</ComponentTOC>-->

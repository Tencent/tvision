<h1 align="center">
  <a href="https://tvision.tencent.com/"><img src="https://tvision.tencent.com/favicon.ico" alt="TVision" width="42" align="absmiddle"></a>
  TVision Charts · React 兼容组件（待废弃）
</h1>

<p align="center">
  <a href="https://www.npmjs.com/package/tvision-charts-component"><img src="https://img.shields.io/npm/v/tvision-charts-component.svg?label=npm%40latest&amp;color=blue" alt="tvision-charts-component 版本"></a>
  <a href="https://www.npmjs.com/package/tvision-charts-component"><img src="https://img.shields.io/npm/dm/tvision-charts-component.svg?color=brightgreen" alt="tvision-charts-component 月下载量"></a>
  <a href="https://github.com/Tencent/tvision/blob/develop/LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue.svg?style=flat&amp;color=brightgreen" alt="License"></a>
</p>

TVision Charts 是基于 Canvas 的高性能图表库，面向大数据可视化场景。

支持折线图、柱状图、瀑布图、饼图、热力图、散点图、仪表盘、统计数字、漏斗图、地图、拓扑图、桑基图、词云等十余种图表。

`tvision-charts-component` 为旧版 React 项目提供 `BasicLine` 等独立图表组件。支持的图表见[组件目录](#组件目录)。新项目请使用 [tvision-charts-react](https://www.npmjs.com/package/tvision-charts-react)。

## 安装

```bash
npm install tvision-charts-component
```

## 快速开始

```jsx
import React from 'react';
import { BasicLine } from 'tvision-charts-component';

export default function Visits() {
  return (
    <BasicLine
      width="100%"
      height={320}
      xAxis={{ data: ['周一', '周二', '周三', '周四', '周五'] }}
      dataSource={[{ name: '访问量', type: 'line', data: [120, 200, 150, 80, 70] }]}
    />
  );
}
```

## 组件目录

<!--<ComponentTOC>-->

- [BasicLine](./src/basicLine/index.tsx) 折线图 · [使用示例](./src/basicLine/README.md)
- [BasicBar](./src/basicBar/index.tsx) 柱状图 · [使用示例](./src/basicBar/README.md)
- [BasicHBar](./src/basicHBar/index.tsx) 水平条状图 · [使用示例](./src/basicHBar/README.md) · [磁盘分区示例](./src/diskPart/README.md)
- [BasicFunnel](./src/basicFunnel/index.tsx) 漏斗图 · [使用示例](./src/basicFunnel/README.md)
- [BasicPie](./src/basicPie/index.tsx) 饼图 · [使用示例](./src/basicPie/README.md)
- [BasicGauge](./src/basicGauge/index.tsx) 仪表盘 · [使用示例](./src/basicGauge/README.md)
- [BasicStat](./src/basicStat/index.tsx) 统计数字 · [使用示例](./src/basicStat/README.md)
- [BasicHeatMap](./src/basicHeatMap/index.tsx) 热力图 · [使用示例](./src/basicHeatMap/README.md)
- [LiquidFillChart](./src/liquidFillChart/index.tsx) 水球图 · [使用示例](./src/liquidFillChart/README.md)
- [RadarChart](./src/radarChart/index.tsx) 雷达图 · [使用示例](./src/radarChart/README.md)
- [BasicTopo](./src/basicTopo/index.tsx) 拓扑图 · [使用示例](./src/basicTopo/README.md)
- [BasicMap](./src/basicMap/index.tsx) 地图 · [使用示例](./src/basicMap/README.md)
- [BasicSankey](./src/basicSankey/index.tsx) 桑基图 · [使用示例](./src/basicSankey/README.md)
- [BasicFlame](./src/basicFlame/index.tsx) 火焰图 · [使用示例](./src/basicFlame/README.md)
- [Wordcloud](./src/wordcloud/index.tsx) 词云 · [使用示例](./src/wordcloud/README.md)
- [BasicTreeMap](./src/basicTreeMap/basicTreeMap.tsx) 矩形树图 · [使用示例](./src/basicTreeMap/README.md)

<!--</ComponentTOC>-->

## 贡献

欢迎参与 TVision Charts 的建设。提交代码前请阅读 [贡献指南](https://github.com/Tencent/tvision/blob/develop/CONTRIBUTING.md)。

- [提交 Pull Request](https://github.com/Tencent/tvision/pulls)
- [反馈问题](https://github.com/Tencent/tvision/issues)

## 致谢

感谢所有为 TVision Charts 作出贡献的同学。

## License

[MIT](https://github.com/Tencent/tvision/blob/develop/LICENSE)

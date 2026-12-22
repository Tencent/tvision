# TVision Charts · React 兼容组件

[![License](https://img.shields.io/badge/license-MIT-blue.svg?style=flat&color=brightgreen)](https://github.com/Tencent/tvision/blob/develop/LICENSE) [![tvision-charts-component](https://nodei.co/npm/tvision-charts-component.svg?style=flat&data=n,v,d&color=blue)](https://www.npmjs.com/package/tvision-charts-component)

该包为旧版 React 项目提供独立图表组件，计划废弃。新项目请使用 [tvision-charts-react](https://www.npmjs.com/package/tvision-charts-react)。

## 使用

```bash
npm install tvision-charts-component
```

```jsx
import React from 'react';
import { BasicLine } from 'tvision-charts-component';

export default function Visits() {
  return (
    <BasicLine
      height={320}
      xAxis={{ data: ['周一', '周二', '周三'] }}
      dataSource={[{ name: '访问量', type: 'line', data: [120, 200, 150] }]}
    />
  );
}
```

## 组件目录

<!--<ComponentTOC>-->

- 折线图
  - [x] [BasicLine](./src/basicLine) - 折线图
- 柱状图
  - [x] [BasicBar](./src/basicBar) - 柱状图
- 条状图
  - [x] [BasicHBar](./src/basicHBar) - 水平条状图，另见[磁盘分区示例](./src/diskPart/README.md)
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
- 矩形树图
  - [x] [BasicTreeMap](./src/basicTreeMap/basicTreeMap.tsx) - 通过 `dataSource` 传入树图数据，使用 `height` 设置高度

<!--</ComponentTOC>-->

[项目主页](https://github.com/Tencent/tvision) · [贡献指南](../../CONTRIBUTING.md) · [License](../../LICENSE)

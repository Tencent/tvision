<h1 align="center">
  <a href="https://tvision.tencent.com/"><img src="https://tvision.tencent.com/favicon.ico" alt="TVision" width="42" align="absmiddle"></a>
  TVision Charts · React
</h1>

<p align="center">
  <a href="https://www.npmjs.com/package/tvision-charts-react"><img src="https://img.shields.io/npm/v/tvision-charts-react.svg?label=npm%40latest&amp;color=blue" alt="tvision-charts-react 版本"></a>
  <a href="https://www.npmjs.com/package/tvision-charts-react"><img src="https://img.shields.io/npm/dm/tvision-charts-react.svg?color=brightgreen" alt="tvision-charts-react 月下载量"></a>
  <a href="https://github.com/Tencent/tvision/blob/develop/LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue.svg?style=flat&amp;color=brightgreen" alt="License"></a>
</p>

TVision Charts 是基于 Canvas 的高性能图表库，面向大数据可视化场景。

支持折线图、柱状图、瀑布图、饼图、热力图、散点图、仪表盘、统计数字、漏斗图、地图、拓扑图、桑基图、词云等十余种图表。

`tvision-charts-react` 为 React 项目提供 `TvisionCharts` 组件。

## 安装

项目需提供 React 和 React DOM 16.3.2 或更高版本。请使用现代浏览器，图表库不支持 IE 11。

```bash
npm install tvision-charts-react
```

## 快速开始

```jsx
import React from 'react';
import TvisionCharts from 'tvision-charts-react';

const options = {
  xAxis: { type: 'category', data: ['周一', '周二', '周三', '周四', '周五'] },
  yAxis: { type: 'value' },
  series: [{ name: '访问量', type: 'line', data: [120, 200, 150, 80, 70] }],
};

export default function App() {
  return (
    <TvisionCharts
      chartType="line"
      options={options}
      style={{ width: '100%', height: 320 }}
    />
  );
}
```

## 组件属性

| 属性 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `chartType` | `string` | 是 | 图表类型，如 `line` 或 `bar` |
| `options` | `any` | 是 | 图表配置，包含坐标轴和数据系列等 |
| `theme` | `string` | 否 | 主题名称 |
| `className` | `string` | 否 | 容器类名 |
| `style` | `CSSProperties` | 否 | 容器样式 |
| `onChartReady` | `(chart: Chart) => void` | 否 | 实例创建后、首次设置配置前调用 |
| `onChartUpdated` | `(chart: Chart) => void` | 否 | 后续配置更新完成后调用 |
| `onChartDestroyed` | `() => void` | 否 | 实例销毁后调用 |

## 贡献

欢迎参与 TVision Charts 的建设。提交代码前请阅读 [贡献指南](https://github.com/Tencent/tvision/blob/develop/CONTRIBUTING.md)。

- [提交 Pull Request](https://github.com/Tencent/tvision/pulls)
- [反馈问题](https://github.com/Tencent/tvision/issues)

## 致谢

感谢所有为 TVision Charts 作出贡献的同学。

## License

[MIT](https://github.com/Tencent/tvision/blob/develop/LICENSE)

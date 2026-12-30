<h1 align="center">
  <a href="https://tvision.tencent.com/"><img src="https://tvision.tencent.com/favicon.ico" alt="TVision" width="42" align="absmiddle"></a>
  TVision Charts · JavaScript
</h1>

<p align="center">
  <a href="https://www.npmjs.com/package/tvision-charts"><img src="https://img.shields.io/npm/v/tvision-charts.svg?label=npm%40latest&amp;color=blue" alt="tvision-charts 版本"></a>
  <a href="https://www.npmjs.com/package/tvision-charts"><img src="https://img.shields.io/npm/dm/tvision-charts.svg?color=brightgreen" alt="tvision-charts 月下载量"></a>
  <a href="https://github.com/Tencent/tvision/blob/develop/LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue.svg?style=flat&amp;color=brightgreen" alt="License"></a>
</p>

TVision Charts 是基于 Canvas 的高性能图表库，面向大数据可视化场景。

支持折线图、柱状图、瀑布图、饼图、热力图、散点图、仪表盘、统计数字、漏斗图、地图、拓扑图、桑基图、词云等十余种图表。

`tvision-charts` 是 TVision Charts 的核心包，适用于原生 JavaScript 或 TypeScript 项目。

## 安装

图表库面向现代浏览器，构建目标为 ES2015，不支持 IE 11。应用如需补齐运行环境缺失的 API，请自行引入相应的 Polyfill。

```bash
npm install tvision-charts
```

## 快速开始

先为图表创建一个有宽高的容器。

```html
<div id="chart" style="width: 100%; height: 320px"></div>
```

```js
import Chart from 'tvision-charts';

const options = {
  xAxis: { type: 'category', data: ['周一', '周二', '周三', '周四', '周五'] },
  yAxis: { type: 'value' },
  series: [{ name: '访问量', type: 'line', data: [120, 200, 150, 80, 70] }],
};

const chart = new Chart('line', document.getElementById('chart'));
chart.setOption(options);
```

## API 说明

| API | 说明 |
| --- | --- |
| `new Chart(type, container)` | 指定图表类型和容器元素，创建图表实例 |
| `chart.setOption(options, theme)` | 设置图表配置，可选传入主题名称 |
| `chart.destroy()` | 销毁图表实例，释放资源 |

### 散点图

散点图的横纵轴均为数值轴。每个数据点可以写成 `[x, y]` 或 `{ value: [x, y] }`。

```js
const options = {
  xAxis: { type: 'value' },
  yAxis: { type: 'value' },
  tooltip: { trigger: 'item' },
  series: [
    {
      name: '样本',
      type: 'scatter',
      symbolSize: 20,
      data: [[10, 8.04], [8.07, 6.95], [13, 7.58], [9.05, 8.81]],
    },
  ],
};
```

| 配置项 | 说明 |
| ------ | ---- |
| `symbolSize` | 标记点的**直径**（像素），默认为 `10` |
| `itemStyle` | 标记点样式，支持 `color`、`borderColor`、`borderWidth`、`opacity`；`color` 未设置时使用系列颜色 |
| `xAxisIndex` / `yAxisIndex` | 使用的坐标轴索引，默认均为 `0` |

当首个系列为散点图时，横轴默认使用数值轴。与折线图等混用时，若散点图排在其他系列之后，请显式设置 `xAxis: { type: 'value' }`。

散点图仅支持圆形标记，暂不支持 `dataZoom`、`markLine` 和 `markArea`。

## 贡献

欢迎参与 TVision Charts 的建设。提交代码前请阅读 [贡献指南](https://github.com/Tencent/tvision/blob/develop/CONTRIBUTING.md)。

- [提交 Pull Request](https://github.com/Tencent/tvision/pulls)
- [反馈问题](https://github.com/Tencent/tvision/issues)

## 致谢

感谢所有为 TVision Charts 作出贡献的同学。

## License

[MIT](https://github.com/Tencent/tvision/blob/develop/LICENSE)

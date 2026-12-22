# [<img src="https://tvision.tencent.com/favicon.ico" alt="TVision" width="42" align="top">](https://tvision.tencent.com/)  tvision-charts

[![tvision-charts](https://nodei.co/npm/tvision-charts.svg?style=flat&data=n,v,d&color=blue)](https://www.npmjs.com/package/tvision-charts) [![License](https://img.shields.io/badge/license-MIT-blue.svg?style=flat&color=brightgreen)](https://github.com/Tencent/tvision/blob/develop/LICENSE)

TVision Charts 是基于 Canvas 的高性能图表库，面向大数据可视化场景。

支持折线图、柱状图、瀑布图、饼图、热力图、散点图、仪表盘、统计数字、漏斗图、地图、关系拓扑图、桑基图、词云等十余种图表。

`tvision-charts` 是核心包，可直接在 JavaScript 或 TypeScript 项目中使用。

## 特性

### 设计规范

基于统一的设计价值观与业务协作，提供开箱即用的可视化图表设计资源。

### 移植性强

使用原生 JavaScript 开发，不依赖任何前端框架。通过简单封装即可移植到 React、Vue 等项目。

### 简单易用

通过属性配置即可完成数据可视化，配置项兼容 ECharts 等主流图表组件的使用习惯。

## 安装

```bash
npm install tvision-charts
```

## 使用方式

`tvision-charts` 通过 JSON 配置实现数据可视化，可以单独使用。

先在页面中添加一个有宽高的图表容器，例如 `<div id="chart" style="width: 100%; height: 320px"></div>`。

```js
import Chart from 'tvision-charts';

const chart = new Chart('line', document.getElementById('chart'));
chart.setOption({
  xAxis: { type: 'category', data: ['周一', '周二', '周三'] },
  yAxis: { type: 'value' },
  series: [{ type: 'line', data: [120, 200, 150] }],
});
```

## 本地开发

```bash
# 在仓库根目录安装依赖
pnpm install

# 在仓库根目录构建全部发布包
pnpm build

# 启动示例（仓库根目录）
pnpm dev:site
```

核心包产物位于 `packages/tvision-charts/dist`。原生示例入口为 `site/src/demos/<分类>/<示例名>/native.js`，与 React 和 Vue 3 示例共用 `options.ts`。

## 散点图 `type: 'scatter'`

散点图要求横纵轴均为数值轴，每个数据项是一个 `[x, y]` 数对，也可以写成 `{ value: [x, y] }`。

```js
var option = {
    xAxis: {},
    yAxis: {},
    tooltip: { trigger: 'item' },
    series: [
        {
            name: '样本',
            type: 'scatter',
            symbolSize: 20,
            data: [[10.0, 8.04], [8.07, 6.95], [13.0, 7.58], [9.05, 8.81]]
        }
    ]
};
```

| 配置项 | 说明 |
| ------ | ---- |
| `symbolSize` | 标记点的**直径**（像素），缺省 `10` |
| `itemStyle` | 标记点样式，支持 `color`、`borderColor`、`borderWidth`、`opacity`；`color` 缺省时使用系列颜色 |
| `xAxisIndex` / `yAxisIndex` | 使用的坐标轴索引，缺省均为 `0` |

存在散点系列时，横轴的默认类型会由 `category` 翻转为 `value`。若散点系列不是 `series[0]`（例如散点与折线混合），需要显式配置 `xAxis: { type: 'value' }`。

首版限制：散点图暂不支持 dataZoom、markLine / markArea，以及自定义 symbol 形状（仅圆形）。

## 相关链接

- [项目主页](https://github.com/Tencent/tvision)
- [贡献指南](../../CONTRIBUTING.md)
- [License](../../LICENSE)

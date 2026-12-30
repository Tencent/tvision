<h1 align="center">
  <a href="https://tvision.tencent.com/"><img src="https://tvision.tencent.com/favicon.ico" alt="TVision" width="42" align="absmiddle"></a>
  TVision Charts
</h1>

<p align="center">
  <a href="./LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue.svg?style=flat&color=brightgreen" alt="License"></a>
</p>

TVision Charts 是基于 Canvas 的高性能图表库，面向大数据可视化场景。

支持折线图、柱状图、瀑布图、饼图、热力图、散点图、仪表盘、统计数字、漏斗图、地图、拓扑图、桑基图、词云等十余种图表，并提供 React 和 Vue 3 封装。

## 产品架构图

![TVision 图表架构](./packages/tvision-charts/images/architect.svg)

## 特性

- **图表组合**：可在同一坐标系中组合折线图和柱状图。
- **设计规范**：提供风格统一的图表样式和设计资源。
- **框架支持**：核心包可独立使用，也提供 React 和 Vue 3 组件。
- **配置方式**：通过 `options` 设置坐标轴、数据系列和提示框等。

## 选择安装包

| 包名 | 版本 | 下载量 | 简介 |
| --- | :---: | :---: | --- |
| [`tvision-charts`](./packages/tvision-charts/README.md) | [![tvision-charts 版本](https://img.shields.io/npm/v/tvision-charts.svg?label=npm%40latest&color=blue)](https://www.npmjs.com/package/tvision-charts) | [![tvision-charts 月下载量](https://img.shields.io/npm/dm/tvision-charts.svg?color=brightgreen)](https://www.npmjs.com/package/tvision-charts) | 核心包，适用于原生 JavaScript 或 TypeScript 项目。 |
| [`tvision-charts-react`](./packages/tvision-charts-react/README.md) | [![tvision-charts-react 版本](https://img.shields.io/npm/v/tvision-charts-react.svg?label=npm%40latest&color=blue)](https://www.npmjs.com/package/tvision-charts-react) | [![tvision-charts-react 月下载量](https://img.shields.io/npm/dm/tvision-charts-react.svg?color=brightgreen)](https://www.npmjs.com/package/tvision-charts-react) | React 封装，通过 `chartType` 和 `options` 配置图表。 |
| [`tvision-charts-vue-next`](./packages/tvision-charts-vue-next/README.md) | [![tvision-charts-vue-next 版本](https://img.shields.io/npm/v/tvision-charts-vue-next.svg?label=npm%40latest&color=blue)](https://www.npmjs.com/package/tvision-charts-vue-next) | [![tvision-charts-vue-next 月下载量](https://img.shields.io/npm/dm/tvision-charts-vue-next.svg?color=brightgreen)](https://www.npmjs.com/package/tvision-charts-vue-next) | Vue 3 封装，通过 `app.use` 注册组件。 |
| [`tvision-charts-component`](./packages/tvision-charts-component/README.md) | [![tvision-charts-component 版本](https://img.shields.io/npm/v/tvision-charts-component.svg?label=npm%40latest&color=blue)](https://www.npmjs.com/package/tvision-charts-component) | [![tvision-charts-component 月下载量](https://img.shields.io/npm/dm/tvision-charts-component.svg?color=brightgreen)](https://www.npmjs.com/package/tvision-charts-component) | 旧版 React 独立图表组件（待废弃）。 |

## 安装

图表库面向现代浏览器，构建目标为 ES2015，不支持 IE 11。应用如需补齐运行环境缺失的 API，请自行引入相应的 Polyfill。

以下以核心包为例。使用框架时，请参阅 [React 快速开始](./packages/tvision-charts-react/README.md#快速开始)或 [Vue 3 快速开始](./packages/tvision-charts-vue-next/README.md#快速开始)。

```bash
npm install tvision-charts
```

## 快速开始

### ES 模块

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

### 通过脚本加载

将核心包的 `dist/umd/index.js` 复制到页面对应目录，通过全局变量 `TCharts` 创建实例。

```html
<div id="chart" style="width: 100%; height: 320px"></div>
<script src="./dist/umd/index.js"></script>
<script>
  const options = {
    xAxis: { type: 'category', data: ['周一', '周二', '周三', '周四', '周五'] },
    yAxis: { type: 'value' },
    series: [{ name: '访问量', type: 'line', data: [120, 200, 150, 80, 70] }],
  };

  const chart = new TCharts('line', document.getElementById('chart'));
  chart.setOption(options);
</script>
```

## 仓库结构

| 目录 | 说明 |
| --- | --- |
| `packages/tvision-charts` | `tvision-charts` 图表核心 |
| `packages/tvision-charts-react` | React 封装 |
| `packages/tvision-charts-vue-next` | Vue 3 封装 |
| `packages/tvision-charts-component` | React 兼容组件（待废弃） |
| `site` | 站点、文档与图表示例 |
| 各子项目的 `_tests_/` | 与 `src/` 同级，单元测试沿用源码目录结构，集成测试放在 `_tests_/integration/` |

## 本地开发

```bash
# 安装依赖
pnpm install

# 启动站点
pnpm dev:site
```

开发站点直接使用图表包源码，无需预先构建。站点默认运行在 `http://localhost:10000`。需要生成包产物时，再单独运行 `pnpm build`。核心包产物位于 `packages/tvision-charts/dist`。

## 文档与示例

[示例源码](./site/src/demos) 提供原生 JavaScript、React 和 Vue 3 三种入口，共用 `options.ts`。原生示例入口为 `site/src/demos/<分类>/<示例名>/native.js`。[图表指南](./site/src/pages/tchart/examples) 引用这些示例，配置项说明见 [API 文档](./site/src/pages/tchart/docs/option)。

## 贡献

欢迎参与 TVision Charts 的建设。提交代码前请阅读 [贡献指南](./CONTRIBUTING.md)。

- [提交 Pull Request](https://github.com/Tencent/tvision/pulls)
- [反馈问题](https://github.com/Tencent/tvision/issues)

## 致谢

感谢所有为 TVision Charts 作出贡献的同学。

## License

[MIT](./LICENSE)

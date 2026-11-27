# TVision Charts

基于 Canvas 自研的高性能大数据可视化图表库，别名 **TCharts**。

TVision Charts 面向大数据场景设计，提供折线图、柱状图/瀑布流图、饼图、热力图、散点图、仪表盘、统计数字、漏斗图、地图、关系拓扑图、桑基图、词云等十余种图表，并通过简单封装支持 React、Vue 等框架。

## 产品架构图

![](./packages/tvision-charts/images/architect.svg)

## 特性

| 功能丰富 | 设计规范 | 移植性强 | 简单易用 |
| --- | --- | --- | --- |
| 覆盖折线图、饼图、柱状图/瀑布流图、热力图、散点图、仪表盘、统计数字、漏斗图、地图、调用链拓扑图等十余种图表，可组合出丰富的可视化效果，更多特性持续迭代中。 | 沉淀了一套完整的可视化设计方案，保证图表视觉统一、交互高效。 | 使用原生 JavaScript 开发，不依赖任何前端框架，通过简单封装即可移植到 React、Vue 等项目。 | 通过属性配置即可完成数据可视化，配置项兼容 ECharts 等主流图表组件的使用习惯。 |

## 安装

```bash
npm install tvision-charts
```

## 快速开始

先在页面中添加一个有宽高的图表容器，例如 `<div id="chart" style="width: 100%; height: 320px"></div>`。

```js
import Chart from 'tvision-charts';

const chart = new Chart('line', document.getElementById('chart'));

chart.setOption({
  xAxis: {
    type: 'category',
    data: ['周一', '周二', '周三', '周四', '周五'],
  },
  yAxis: {
    type: 'value',
  },
  series: [
    {
      type: 'line',
      name: '访问量',
      data: [120, 200, 150, 80, 70],
    },
  ],
});
```

也可以直接通过 UMD 产物使用，全局变量为 `TCharts`：

```html
<script src="./dist/umd/index.js"></script>
<script>
  const chart = new TCharts('line', document.getElementById('chart'));
  chart.setOption({
    xAxis: { type: 'category', data: ['周一', '周二', '周三'] },
    yAxis: { type: 'value' },
    series: [{ type: 'line', data: [120, 200, 150] }],
  });
</script>
```

## 仓库结构

| 目录 | 说明 | npm 包 |
| --- | --- | --- |
| `packages/tvision-charts` | `tvision-charts` 图表核心 | [![npm](https://img.shields.io/npm/v/tvision-charts.svg?style=flat)](https://www.npmjs.com/package/tvision-charts) |
| `packages/tvision-charts-react` | React 封装 | [![npm](https://img.shields.io/npm/v/tvision-charts-react.svg?style=flat)](https://www.npmjs.com/package/tvision-charts-react) |
| `packages/tvision-charts-vue-next` | Vue 封装 | [![npm](https://img.shields.io/npm/v/tvision-charts-vue-next.svg?style=flat)](https://www.npmjs.com/package/tvision-charts-vue-next) |
| `packages/tvision-charts-component` | 图表组件 | [![npm](https://img.shields.io/npm/v/tvision-charts-component.svg?style=flat)](https://www.npmjs.com/package/tvision-charts-component) |
| `site` | 站点、文档与图表示例 | - |
| `tests/ut` | 单元测试 | - |

## 本地开发

```bash
# 安装依赖
pnpm install --frozen-lockfile

# 构建图表包
pnpm build

# 启动站点
pnpm dev:site
```

站点默认运行在 `http://localhost:10000`。完整开发说明见 [CONTRIBUTING.md](./CONTRIBUTING.md)。

## 文档与示例

图表示例与设计文档位于 `site/src/pages/tchart/examples`，可直接在站点中浏览；API 文档位于站点的「API 文档」栏目。

## 贡献

欢迎参与 TVision Charts 的建设。提交代码前请阅读 [贡献指南](./CONTRIBUTING.md)。

- [提交 Pull Request](https://github.com/Tencent/tvision/pulls)
- [反馈问题](https://github.com/Tencent/tvision/issues)

## 致谢

感谢所有为 TVision Charts 作出贡献的同学。

## License

[MIT](./LICENSE)

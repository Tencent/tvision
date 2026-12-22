# [<img src="https://tdesign.gtimg.com/site/ecosystem/tvision.png" alt="TVision" width="40" align="absmiddle">](https://tvision.tencent.com/) TVision Charts

[![License](https://img.shields.io/badge/license-MIT-blue.svg?style=flat&color=brightgreen)](./LICENSE) [![tvision-charts](https://nodei.co/npm/tvision-charts.svg?style=flat&data=n,v,d&color=blue)](https://www.npmjs.com/package/tvision-charts) [![tvision-charts-react](https://nodei.co/npm/tvision-charts-react.svg?style=flat&data=n,v,d&color=blue)](https://www.npmjs.com/package/tvision-charts-react) [![tvision-charts-vue-next](https://nodei.co/npm/tvision-charts-vue-next.svg?style=flat&data=n,v,d&color=blue)](https://www.npmjs.com/package/tvision-charts-vue-next) [![tvision-charts-component](https://nodei.co/npm/tvision-charts-component.svg?style=flat&data=n,v,d&color=blue)](https://www.npmjs.com/package/tvision-charts-component)

基于 Canvas 自研的高性能大数据可视化图表库，别名 **TCharts**。

TVision Charts 面向大数据场景设计，提供折线图、柱状图/瀑布流图、饼图、热力图、散点图、仪表盘、统计数字、漏斗图、地图、关系拓扑图、桑基图、词云等十余种图表，并通过简单封装支持 React、Vue 等框架。

## 产品架构图

![TVision 图表架构](./packages/tvision-charts/images/architect.svg)

## 特性

| 功能丰富 | 设计规范 | 移植性强 | 简单易用 |
| --- | --- | --- | --- |
| 覆盖折线图、饼图、柱状图/瀑布流图、热力图、散点图、仪表盘、统计数字、漏斗图、地图、调用链拓扑图等十余种图表，可组合出丰富的可视化效果，更多特性持续迭代中。 | 沉淀了一套完整的可视化设计方案，保证图表视觉统一、交互高效。 | 使用原生 JavaScript 开发，不依赖任何前端框架，通过简单封装即可移植到 React、Vue 等项目。 | 通过属性配置即可完成数据可视化，配置项兼容 ECharts 等主流图表组件的使用习惯。 |

## 选择安装包

- 原生 JavaScript 或 TypeScript 项目使用 [tvision-charts](./packages/tvision-charts/README.md)，通过 `new Chart` 创建实例。
- React 项目使用 [tvision-charts-react](./packages/tvision-charts-react/README.md)，通过 `chartType` 和 `options` 配置组件。
- Vue 3 项目使用 [tvision-charts-vue-next](./packages/tvision-charts-vue-next/README.md)，通过 `app.use` 注册组件。
- 维护使用 `BasicLine` 等独立 React 组件的旧项目时，参阅 [tvision-charts-component](./packages/tvision-charts-component/README.md)。

### 安装核心包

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

也可以将核心包的 `dist/umd/index.js` 复制到页面对应目录后通过脚本加载，全局变量为 `TCharts`：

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

| 目录 | 说明 |
| --- | --- |
| `packages/tvision-charts` | `tvision-charts` 图表核心 |
| `packages/tvision-charts-react` | React 封装 |
| `packages/tvision-charts-vue-next` | Vue 封装 |
| `packages/tvision-charts-component` | 旧版 React 兼容组件 |
| `site` | 站点、文档与图表示例 |
| `__tests__`、`tests/integration` | 源码旁的单元测试和包内集成测试 |

## 本地开发

```bash
# 安装依赖
pnpm install

# 启动站点
pnpm dev:site
```

开发站点直接使用图表包源码，无需预先构建。站点默认运行在 `http://localhost:10000`。需要生成包产物时，再单独运行 `pnpm build`。完整开发说明见 [CONTRIBUTING.md](./CONTRIBUTING.md)。

## 文档与示例

[示例源码](./site/src/demos) 提供原生、React 和 Vue 3 三种入口。[图表指南](./site/src/pages/tchart/examples) 引用这些示例，配置项说明见 [API 文档](./site/src/pages/tchart/docs/option)。

## 贡献

欢迎参与 TVision Charts 的建设。提交代码前请阅读 [贡献指南](./CONTRIBUTING.md)。

- [提交 Pull Request](https://github.com/Tencent/tvision/pulls)
- [反馈问题](https://github.com/Tencent/tvision/issues)

## 致谢

感谢所有为 TVision Charts 作出贡献的同学。

## License

[MIT](./LICENSE)

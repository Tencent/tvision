## 静态文档目录

本目录存放官网的静态 Markdown 文档。页面路由在 `site/src/routes/site.config.mjs` 与 `site/src/routes/tchart/` 中声明，修改文档时请同步检查路由。

### about

- 关于我们：`introduce.md`（路由 `/about/introduce`）
- 如何贡献：仓库根目录的 [`CONTRIBUTING.md`](../../CONTRIBUTING.md)（路由 `/about/contributing`，本目录不再另存副本）
- 联系我们：`contact.md`（路由 `/about/contact`）

### design

- 组件概览：`composition.md`（路由 `/design/composition`）
- 标题：`title.md`（路由 `/design/title`）
- 直角坐标系：`axis.md`（路由 `/design/axis`）
- 图例：`legend.md`（路由 `/design/legend`）
- 数据标签：`label.md`（路由 `/design/label`）
- 数据提示：`tooltip.md`（路由 `/design/tooltip`）
- 缩略轴：`thumbnail_axis.md`（路由 `/design/thumbnail_axis`）
- 辅助线：`auxiliary_line.md`（路由 `/design/auxiliary_line`）

「设计原则」和「全局样式」页面由 `site/src/pages/design/` 下的 Vue 组件实现，不对应本目录中的 Markdown 文件。

### tchart

- 简介：`intro.md`（路由 `/tchart/intro`）
- 快速开始：
  - 原生：`quick-start/native.md`（路由 `/tchart/intro/quick-start/native`）
  - Vue 3：`quick-start/vue3.md`（路由 `/tchart/intro/quick-start/vue3`）
  - React：`quick-start/react.md`（路由 `/tchart/intro/quick-start/react`）

配置项的 API 文档位于 `site/src/pages/tchart/docs/option/`，全局配置文档（主题配置、深色模式）位于 `site/src/pages/tchart/docs/global/`，路由在 `site/src/routes/tchart/example.js` 注册；图表使用与设计指南位于 `site/src/pages/tchart/examples/`，均由 `site/plugin-tdoc/` 渲染，不属于本目录。

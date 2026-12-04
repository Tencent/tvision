## TVision 站点

在仓库根目录使用 Node.js 22.22.3 或更新的 22.x 版本和仓库锁定的 pnpm：

```sh
pnpm install --frozen-lockfile
pnpm dev:site
```

开发命令先按 workspace 依赖顺序构建站点用到的原生核心、Vue、React 和通用组件包，复制示例图片，再启动 Vite 7。修改包源码后，在另一个终端运行 `pnpm build:site-deps` 并重新加载页面。修改站点和 Demo 源码时可使用 Vite 热更新。依赖包产物已准备好时，可用 `pnpm --filter tvision-site dev` 直接重启站点。

生产构建：

```sh
pnpm build:site
```

产物位于 `site/_site/`。

## 图表示例

示例按图表类别和名称存放，例如 `site/src/demos/line/basic-line/`。

- `options.ts` 导出 `createOptions()`。通用数据、图表配置和绘制辅助函数都在这里，每次调用返回新配置。
- 官网图表预览直接使用 `vue.vue`。切换单个示例的代码标签页只更新源码和该示例的操作。
- `preview.vue` 用于独立页，根据 `?framework=` 挂载对应的示例入口。
- `native.js`、`react.jsx`、`vue.vue` 是实际运行的框架示例入口。源码面板读取同一个文件并内联 `options.ts`。原生 JS 入口导出 `mountDemo(container, theme)`，并返回主题更新和销毁方法。

新增目录后可在 `/tchart/demos/<分类>` 查看该分类下的独立示例，并通过 `/tchart/demos/<分类>/<名称>` 直达单个示例。例如 `/tchart/demos/line/dynamic-options?framework=react`。独立页从示例目录自动收集入口。

在 `site/src/pages/tchart/examples/<分类>/<分类>.md` 中加入 `{{ 示例目录名 }}`，就会按 Markdown 的顺序出现在官网图表页。只用于独立调试的示例无需加入 Markdown。官网图表页如 `/tchart/line`，代码标签依次为原生 JS、Vue 3、React，默认选择 Vue 3。图表预览和代码区跟随网站主题。「复制代码」和「在新窗口打开」均使用当前标签所选的框架。

图表卡片和独立页可用左上角的箭头在全宽与 400 px 之间切换。卡片的「更多个性化定制」打开图表配置编辑器，可编辑配置、立即运行或查看完整代码。已有 `/tchart/editor/<分类>/<名称>?framework=...&options=...&demoCode=...` 链接可以继续打开。

快速开始的三个安装指南使用 `/tchart/intro/quick-start/native`、`/tchart/intro/quick-start/vue3` 和 `/tchart/intro/quick-start/react`。旧的查询参数链接会重定向到对应指南。图表页固定用 Vue 3 预览，独立 Demo 页通过 `?framework=` 选择运行框架。

静态托管需要将深层 URL 回退到 `index.html`。Surge 预览使用构建流程生成的 `200.html`。

## 历史示例

访问 `/tchart/demos/legacy` 可以按名称查找从各包迁入的示例。历史示例独立于官网图表页。

- `site/public/legacy/native/demo/` 保存核心包 HTML 和相对路径资源。Vite 在开发和生产构建中提供本地构建的 UMD 文件。
- `site/legacy/` 保存 React、Vue 和通用组件的独立 HTML 入口。对应源码在 `site/src/legacy/`。React 和 Vue 的 UMD 验证页位于 `site/public/legacy/`。
- 通用组件的单个示例可通过 `/legacy/component/index.html?example=basicLine/Basic` 访问。原 Markdown 片段也可在历史示例页打开。
- 各包的 `pnpm dev` 转发到站点，并打开该包对应的入口。

兼容组件地图与核心 HTML 共用 GeoJSON。历史扩展中国地图文件在仓库中缺失，相关示例使用现有中国地图数据。世界地图使用 [Apache ECharts 测试数据](https://github.com/apache/echarts/blob/master/test/data/map/json/world.json)，许可和归属随数据一同保存。

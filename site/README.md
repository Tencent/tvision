## TVision 站点

在仓库根目录使用 Node.js 22.22.3 或更新的 22.x 版本和仓库锁定的 pnpm：

```sh
pnpm install --frozen-lockfile
pnpm dev:site
```

开发命令先按 workspace 依赖顺序构建站点用到的原生核心、Vue、React 和通用组件包，复制示例图片，再启动 Vite 7。修改包源码后，在另一个终端运行 `pnpm build:site-deps` 并重新加载页面。修改站点和 Demo 源码时可使用 Vite 热更新。依赖包产物已准备好时，可用 `pnpm --filter tvision-site dev` 直接重启站点。

`pnpm build:site` 只打包官网 Markdown 引用的现代 Demo。PR 预览使用 `pnpm build:site:preview`，收录所有现代 Demo，与本地开发的范围一致。两种命令都输出到 `site/_site/`。

## 图表示例

示例按图表类别和名称存放，例如 `site/src/demos/line/basic-line/`。

- `options.ts` 导出 `createOptions()`，集中维护三套入口共用的数据、配置和绘图辅助函数。一个示例有多个图表配置时可导出 `createCases()`，返回 `{ title, options }` 列表，供编辑器选择。依赖异步数据的示例可同时导出 `loadOptions(signal, options)`，为运行时的配置补充数据。
- `native.js`、`vue.vue` 和 `react.jsx` 是三个框架的运行入口。原生入口导出 `mountDemo(container, theme)`，并返回主题更新和销毁方法。源码面板读取这些入口文件，并内联同目录的 `options.ts`。
- 示例目录供官网卡片、示例索引和编辑器共用。生产构建根据官网 Markdown 引用生成目录，预览和本地开发按示例目录自动发现。
- 图表概览使用官网示例的 Vue 3 入口和站点主题，只挂载视口内的预览。卡片标题来自对应 Markdown，点击卡片进入示例正文。拓扑图可从单独的图表页访问。

在 `/tchart/demos` 浏览示例分类，在 `/tchart/demos/<分类>` 查找当前构建中该分类的示例。开发和分享单个示例统一使用 `/tchart/editor/<分类>/<名称>?framework=native|vue|react`，例如 `/tchart/editor/line/basic-line?framework=react`。省略框架时使用原生 JS。

在 `site/src/pages/tchart/examples/<分类>/<分类>.md` 中加入 `{{ 示例目录名 }}`，示例就会按 Markdown 的顺序出现在官网图表页。仅用于独立调试的示例放在同一个目录体系内，通过本地开发或 PR 预览的索引和编辑器 URL 访问。官网图表页固定用 Vue 3 预览，源码标签依次为原生、Vue 3、React，默认选择原生。「复制代码」和「在新窗口打开」都使用当前标签选中的框架。普通点击「在新窗口打开」会将示例的默认配置、数据和框架源码压缩进链接，打开后还原该份配置。较大的数据快照保存在 URL 片段中。

编辑页默认运行该框架的原始示例。点击「立即运行」应用右侧「编辑配置」中的配置，并可以返回原始示例。右侧也可查看和复制「完整代码」。图表卡片和原始示例都可用左上角的箭头在全宽与 400 px 之间切换。旧的 `/tchart/demos/<分类>/<名称>` 链接会携带原查询参数和片段跳转到编辑页，包含 `options` 和 `demoCode` 的旧分享链接也能继续打开。

快速开始使用页内标签切换框架，默认打开原生指南。三个安装指南使用 `/tchart/intro/quick-start/native`、`/tchart/intro/quick-start/vue3` 和 `/tchart/intro/quick-start/react`。旧的查询参数链接会重定向到对应指南。

静态托管需要将深层 URL 回退到 `index.html`。Surge 预览使用构建流程生成的 `200.html`。

## 历史示例

开发服务启动时会在终端打印历史示例入口。默认访问 `http://127.0.0.1:10000/tchart/demos/legacy`，可按名称查找从各包迁入的示例。生产构建和 PR 预览默认排除历史归档。需要同时打包历史索引、独立 HTML 及其资源时，可为任一构建命令设置 `SITE_INCLUDE_LEGACY=1`，例如：

```sh
SITE_INCLUDE_LEGACY=1 pnpm build:site
```

- `site/public/legacy/native/demo/` 保存核心包 HTML 和相对路径资源。Vite 在开发和显式开启历史示例的构建中提供本地构建的 UMD 文件。
- `site/legacy/` 保存 React、Vue 和通用组件的独立 HTML 入口。对应源码在 `site/src/legacy/`。React 和 Vue 的 UMD 验证页位于 `site/public/legacy/`。
- 通用组件的单个示例可通过 `/legacy/component/index.html?example=basicLine/Basic` 访问。原 Markdown 片段也可在历史示例页打开。
- 各包的 `pnpm dev` 转发到站点，并打开该包对应的入口。

兼容组件地图与核心 HTML 共用 GeoJSON。历史扩展中国地图文件在仓库中缺失，相关示例使用现有中国地图数据。世界地图使用 [Apache ECharts 测试数据](https://github.com/apache/echarts/blob/master/test/data/map/json/world.json)，许可和归属随数据一同保存。

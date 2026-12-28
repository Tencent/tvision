## TVision 站点

在仓库根目录使用 Node.js `^22.22.3 || ^24.15.0 || >=26.0.0`（见 `site/package.json` 的 `engines`）和仓库锁定的 pnpm 10.34.9：

```sh
pnpm install --frozen-lockfile
pnpm dev:site
```

`pnpm dev:site` 和 `pnpm build:site` 默认通过 Vite alias 加载图表包源码。开发时支持热更新，无需先构建图表包。

要验证发布产物，运行 `pnpm dev:dist`。它先构建四个包，再关闭图表包的源码别名，按各包的 `package.json` 入口加载 `dist`。修改包源码后需重新构建。站点和 Demo 文件仍支持热更新。历史示例中的 UMD 页面在两种模式下都读取已构建的文件。

同时对照两个预览时，可在另一个终端运行 `pnpm dev:dist --port 10001`，访问相同的示例路径。

预览和正式站点通过 `SITE_MODE` 选择站点内容，共用 `pnpm build:site`、同一份 Vite 配置和默认生产模式。两种构建都输出到 `site/_site/`。

| 构建 | 命令 | 现代示例范围 |
| --- | --- | --- |
| PR 预览 | `SITE_MODE=preview pnpm build:site` | 官网示例和独立调试示例 |
| 正式站点 | `SITE_MODE=production pnpm build:site` | 官网 Markdown 引用的示例 |

`pnpm build:site` 默认使用 `production`。概览图片通过生成的 URL 映射读取。

## 站点导航回归测试

导航逻辑测试随仓库根目录的 `pnpm test` 运行。只跑这一项时使用：

```sh
pnpm test --run --project @tvision-site navigation.test.ts
```

测试直接检查 WOA 域名对应的导航配置和首页路由，无需启动站点或浏览器。

## 图表示例

示例按图表类别和名称存放，例如 `site/src/demos/line/basic-line/`。

- `options.ts` 导出 `createOptions()`，集中维护三套入口共用的数据、配置和绘图辅助函数。一个示例有多个图表配置时可导出 `createCases()`，返回 `{ title, options }` 列表，供编辑器选择。依赖异步数据的示例可同时导出 `loadOptions(signal, options)`，为运行时的配置补充数据。数据无法写进配置、需要命令式绘制的示例（如拓扑图）导出 `draw(chart)`，Vue 和 React 的首次就绪回调早于 `setOption`，拓扑示例在 `draw` 内等待一个微任务再绘制，并返回 Promise 供编辑器捕获异常。配置更新时会再次调用 `draw`，因此需要保证幂等。
- `native.js`、`vue.vue` 和 `react.jsx` 是三个框架的运行入口。原生入口导出 `mountDemo(container, theme)`，并返回主题更新和销毁方法。源码面板读取这些入口文件，并内联同目录的 `options.ts`。
- 示例目录供官网卡片、示例索引和编辑器共用。生产构建根据官网 Markdown 引用生成目录，预览和本地开发按示例目录自动发现。
- 示例外壳集中在 `site/src/chart-editor/`：`catalog.js` 读取 `virtual:chart-demo-catalog`，`replay.ts` 加载配置数据并将 `draw` 交给预览组件，`snapshot.js` 负责配置快照的压缩与还原，`components/` 和 `editor/` 分别存放示例卡片与编辑器。`site/src/demos/` 只放示例内容，编辑器路由直接加载 `editor/chart-editor.vue`。

在 `/tchart/demos` 浏览示例分类，在 `/tchart/demos/<分类>` 查找当前构建中该分类的示例。点击示例名称会打开带配置、数据和源码的编辑器链接。编辑器使用 `/tchart/editor/<分类>/<名称>`，通过 `framework=native|vue|react` 选择框架，省略时使用原生 JS。

在 `site/src/pages/tchart/examples/<分类>/<分类>.md` 中加入 `{{ 示例目录名 }}`，示例就会按 Markdown 的顺序出现在官网图表页。仅用于独立调试的示例放在同一个目录体系内，通过本地开发或 PR 预览的索引和编辑器 URL 访问。官网图表页固定用 Vue 3 预览，源码标签依次为原生、Vue 3、React，默认选择原生。「复制代码」、「在新窗口打开」和「在 StackBlitz 中打开」都使用当前标签选中的框架。「在新窗口打开」和示例索引共用链接生成逻辑，将示例的默认配置、数据和框架源码压缩进链接，打开后还原该份配置；示例导出了 `draw(chart)` 时，编辑器会从当前站点的示例模块取出它并重建图形。较大的数据快照保存在 URL 片段中。「在 StackBlitz 中打开」会用当前框架的示例源码生成可运行的 Vite 项目，并附带示例引用的 `/data` 数据文件。

编辑页默认预览链接中的配置。点击「立即运行」应用右侧「编辑配置」中的配置，也可切回当前站点的原始示例。右侧也可查看和复制「完整代码」。图表卡片和原始示例都可用左上角的箭头在全宽与 400 px 之间切换。旧的 `/tchart/demos/<分类>/<名称>` 链接会携带原查询参数和片段跳转到编辑页，已有的完整分享链接可直接打开。旧短链接在站点包含对应示例时会自动补齐快照。

快速开始使用页内标签切换框架，默认打开原生指南。三个安装指南使用 `/tchart/intro/quick-start/native`、`/tchart/intro/quick-start/vue3` 和 `/tchart/intro/quick-start/react`。旧的查询参数链接会重定向到对应指南。

静态托管需要将深层 URL 回退到 `index.html`。Surge 预览使用构建流程生成的 `200.html`。

## 历史示例

开发服务启动时会在终端打印历史示例入口。默认访问 `http://127.0.0.1:10000/tchart/demos/legacy`，可按名称查找从各包迁入的示例。生产构建和 PR 预览默认排除历史归档。需要同时打包历史索引、独立 HTML 及其资源时，可为任一构建命令设置 `SITE_INCLUDE_LEGACY=1`，例如：

```sh
SITE_INCLUDE_LEGACY=1 pnpm build:site
```

- `site/legacy/static/` 存放原生 HTML、UMD 验证页和相对路径资源。开启归档时，静态文件原样复制到产物的 `legacy/`，并使用 workspace 构建的 UMD 文件；首次打包归档前先运行 `pnpm build`。
- `site/legacy/{react,vue,component}/index.html` 是 Vite 入口，对应源码位于 `site/legacy/src/`。开发和归档构建使用相同的 `/legacy/…` 地址。
- 通用组件的单个示例可通过 `/legacy/component/index.html?example=basicLine/Basic` 访问。原 Markdown 片段也可在历史示例页打开。
- 各包的 `pnpm dev` 转发到站点，并打开该包对应的入口。

兼容组件地图与核心 HTML 共用 GeoJSON。历史扩展中国地图文件在仓库中缺失，相关示例使用现有中国地图数据。世界地图使用 [Apache ECharts 测试数据](https://github.com/apache/echarts/blob/master/test/data/map/json/world.json)，许可和归属随数据一同保存。

## 概览图片映射

图表概览使用唯一清单 `site/src/generated/example-screenshots.json`。截图工具从示例文档提取分类、slug 和标题。概览按菜单排序，以 slug 标识示例，标题用于展示和文档锚点，按主题选择 light 或 dark 路径。

默认图片前缀为 `https://tvision.tencent.com/example-screenshots`。本地生成截图后可设置 `VITE_EXAMPLE_IMAGE_BASE=/example-screenshots` 预览仓库根目录 `screenshot-output/` 下的图片。PNG 不提交到 Git。

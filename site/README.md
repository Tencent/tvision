## TVision 站点

在仓库根目录使用 Node.js 22.22.3 或更新的 22.x 版本和仓库锁定的 pnpm：

```sh
pnpm install --frozen-lockfile
pnpm dev:site
```

开发命令先按 workspace 依赖顺序构建站点用到的原生核心、Vue 和 React 包，复制示例图片，再启动 Vite 7。修改包源码后，在另一个终端运行 `pnpm build:site-deps` 并重新加载页面。修改站点和 Demo 源码时可使用 Vite 热更新。依赖包产物已准备好时，可用 `pnpm --filter tvision-site dev` 直接重启站点。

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

新增目录后可直达 `/tchart/demos/<分类>/<名称>`。例如 `/tchart/demos/line/dynamic-options?framework=react`。

在 `site/src/pages/tchart/examples/<分类>/<分类>.md` 中加入 `{{ 示例目录名 }}`，就会按 Markdown 的顺序出现在官网图表页。只用于独立调试的示例无需加入 Markdown。官网图表页如 `/tchart/line`，每个示例的代码标签默认选择 Vue 3。「复制代码」和「在新窗口打开」均使用当前标签所选的框架。

静态托管需要将深层 URL 回退到 `index.html`。Surge 预览使用构建流程生成的 `200.html`。

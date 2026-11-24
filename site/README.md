## TVision 站点

在仓库根目录使用 Node.js 18 和 pnpm：

```sh
pnpm install --frozen-lockfile
pnpm dev:site
```

开发命令通过 `pnpm build:site:deps` 先构建本地 `tvision-charts`、`tvision-charts-vue-next` 和 `tvision-charts-react`，复制示例图片，再启动 Vue 3 站点。本地核心、Vue 或 React 封装变更后需重新构建对应包。

生产构建：

```sh
pnpm build:site
```

产物位于 `site/_site/`。

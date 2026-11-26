---
title: 如何贡献
---

# TVision Charts 贡献指南

欢迎参与 TVision Charts。你可以反馈问题、改进文档和示例、提出建议，也可以提交代码。

## 反馈问题

提交问题前，建议先搜索已有反馈，确认是否已有讨论或解决方案。请尽量说明使用的包和版本、运行环境、复现步骤、预期结果与实际结果；涉及图表问题时，提供最小可复现示例会有助于定位。

文档错误、兼容性问题和功能建议也欢迎反馈。如果准备处理已有问题，可以先留言说明，方便与其他贡献者协调。

## 进行开发

请使用 Node.js 18.12.0 及以上版本与 pnpm 10.34.9 进行开发。可通过 `node --version` 和 `pnpm --version` 检查当前版本。

TVision Charts 使用 pnpm 工作区管理图表核心、框架封装和站点。多数情况下，参与贡献只需要关注 `packages/tvision-charts` 与 `site` 的相关代码。

### 1. 安装依赖

从项目实际使用的仓库克隆代码，进入仓库根目录后安装依赖：

```bash
pnpm install --frozen-lockfile
```

如果从旧的 npm 安装环境迁移且遇到依赖布局问题，请先清理旧的 `node_modules`，再重新安装。不要随意修改锁文件；确需调整依赖时，请同步提交 `pnpm-lock.yaml`。

### 2. 构建图表包

站点通过各包的构建产物预览图表，首次启动站点前需先构建依赖包：

```bash
pnpm build
```

该命令按 `packages/*` 逐包构建，产出各自的 `dist`。

### 3. 本地运行站点

```bash
pnpm dev:site
```

该命令会先构建站点依赖，再启动站点开发服务。完成后访问终端输出的本地地址，默认端口为 `10000`。

### 4. 单独构建或预览示例


## 目录结构

```text
.
├── packages
│   ├── tvision-charts          // tvision-charts 图表核心
│   ├── tvision-charts-react    // React 封装
│   ├── tvision-charts-vue-next // Vue 封装
│   └── tvision-charts-component// 图表组件相关代码
├── site                        // 站点、文档与图表示例
│   ├── src/pages/tchart        // 图表示例页面与设计文档
│   ├── tvision-document        // 文档内容（Markdown）
│   ├── public                  // 静态资源（含示例与设计图）
│   └── plugin-tdoc             // 文档渲染插件
├── tests/ut                    // 单元测试
├── common                      // 公共构建配置
└── scripts                     // 版本发布等脚本
```

## 本地开发与验证

根据修改范围，运行相应的检查，并在提交说明中写明验证结果：

```bash
# 运行所有已配置的测试
pnpm test

# 构建所有图表包与站点
pnpm build:site

# 一次运行测试和全部构建
pnpm check

# 构建站点依赖并启动站点
pnpm dev:site

# 构建站点及其依赖
pnpm build:site
```

`pnpm test` 运行根目录配置的核心单元测试。

修改图表、示例或交互时，请检查受影响的页面；修改构建或包入口时，还应检查对应包的构建产物。站点图表示例根据所选框架，分别使用本地构建的原生图表核心、Vue 封装或 React 封装进行预览。

### 命令命名

在子项目中，`dev` 启动开发服务，`build` 生成项目的主要产物，额外的构建使用 `build:<目标>`。`typecheck` 只检查类型，`build:types` 生成类型声明。

## 分支规范

请勿直接在默认分支上开发。每次改动从默认分支切出新分支，保持改动范围单一、可回溯：

```bash
git checkout -b feature/bar-windowing
```

分支命名的常用前缀：

- `feature/`：新增功能
- `fix/`：缺陷修复
- `docs/`：文档与示例
- `refactor/`：不改变行为的重构
- `chore/`：构建、依赖与工具链

需要通过 Fork 协作时，从个人 Fork 创建同名分支，并在提交前同步上游的最新代码：

```bash
git remote add upstream <上游仓库地址>
git fetch upstream
git rebase upstream/<默认分支>
```

## 提交代码

在独立分支完成修改，保持改动范围清晰。提交信息遵循 [Conventional Commits](https://conventionalcommits.org/)，例如：

```text
feat(bar): 增加柱状图配置
fix(line): 修复折线图显示
docs: 更新快速开始
```

常用类型包括 `feat`、`fix`、`docs`、`style`、`refactor`、`test` 和 `chore`。项目通过 commitlint 检查提交信息，可使用 `pnpm commit` 辅助生成规范化的提交说明。

提交 Pull Request 时，请描述问题、修改内容和验证结果，并关联相关问题。提交后关注评审意见和检查结果，与维护者一起完成修改。

## 文档与更新日志

站点「如何贡献」页面与仓库根目录使用同一份贡献指南；需要更新时，请修改根目录的 `CONTRIBUTING.md`。

涉及用户可见的行为变化时，请在提交说明中清楚描述，方便维护者整理更新日志。

需要写入发布日志时，在 PR 描述中添加以下内容。使用具体的 npm 包名划分条目，或用 `all` 将同一条目应用到四个包。维护者批准 PR 或评论 `/changelog` 后，发布机器人会暂存日志。

```markdown
### 📝 更新日志

#### tvision-charts

- fix(line): 修复折线图显示
```

## 版本管理

1. 核对四个 npm 包已发布的版本，从 `develop` 创建 `release/<版本号>` 分支。
2. 修改 `packages/tvision-charts/package.json` 的 `version`，执行 `pnpm version:async` 同步其余三个包及其核心依赖范围，再执行 `pnpm install --lockfile-only` 更新锁文件。
3. 提交四个包的版本变更和锁文件，向 `develop` 创建 release PR。稳定版发布前，检查机器人生成的日志评论并删除首行提示，机器人会将确认后的日志写入各包的 `CHANGELOG.md`。
4. 合并 release PR 后，`auto-release` 构建四个包并通过 npm OIDC 按依赖顺序发布。稳定版有已确认日志的包会创建 `<包名>@<版本号>` GitHub Release 和标签。预发布版本使用版本号中的预发布标识作为 npm dist-tag。部分包已发布时可重跑该 workflow，Action 会跳过 registry 已存在的版本。

首次使用前，在四个 npm 包的 Trusted publishing 设置中分别授权 GitHub 仓库 `Tencent/tvision` 的 `auto-release.yml`。仓库的 `TDESIGN_BOT_TOKEN` 需要能够读取 PR、提交发布日志和创建 GitHub Release。`TRANSLATE_API_KEY` 可用于生成英文日志。

## 开发规范

- **类型优先**：新增代码使用 TypeScript，避免 `any` 与类型断言绕过检查。
- **类型检查**：改动后先通过类型检查，再验证渲染效果。
- **示例可复现**：站点示例应可独立打开，不依赖未提交的本地文件。
- **样式隔离**：示例页面的样式只作用于示例区域，避免影响全局。

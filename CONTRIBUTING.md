---
title: 如何贡献
---

# TVision Charts 贡献指南

欢迎参与 TVision Charts。你可以反馈问题、改进文档和示例、提出建议，也可以提交代码。

## 反馈问题

提交问题前，建议先搜索已有反馈，确认是否已有讨论或解决方案。请尽量说明使用的包和版本、运行环境、复现步骤、预期结果与实际结果；涉及图表问题时，提供最小可复现示例会有助于定位。

文档错误、兼容性问题和功能建议也欢迎反馈。如果准备处理已有问题，可以先留言说明，方便与其他贡献者协调。

## 进行开发

请使用 Node.js 22.12.0 及以上版本与 pnpm 10.34.9 进行开发。可通过 `node --version` 和 `pnpm --version` 检查当前版本。

TVision Charts 使用 pnpm 工作区管理图表核心、框架封装和站点。多数情况下，参与贡献只需要关注 `packages/tvision-charts` 与 `site` 的相关代码。

### 1. 安装依赖

从项目实际使用的仓库克隆代码，进入仓库根目录后安装依赖：

```bash
pnpm install --frozen-lockfile
```

如果从旧的 npm 安装环境迁移且遇到依赖布局问题，请先清理旧的 `node_modules`，再重新安装。不要随意修改锁文件；确需调整依赖时，请同步提交 `pnpm-lock.yaml`。

### 2. 按需构建图表包

站点开发直接使用各图表包的源码，启动前无需构建。需要检查包产物时，在仓库根目录运行：

```bash
pnpm build
```

该命令按 `packages/*` 逐包构建，产出各自的 `dist`。

### 3. 本地运行站点

```bash
pnpm dev:site
```

该命令直接启动站点开发服务。站点通过 Vite alias 加载本地源码，完成后访问终端输出的本地地址，默认端口为 `10000`。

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
├── CONTRIBUTING.md             // 贡献指南与测试规范
├── common                      // 公共构建配置
└── scripts                     // 版本发布等脚本
```

## 本地开发与验证

根据修改范围，运行相应的检查，并在提交说明中写明验证结果：

```bash
# 运行所有已配置的测试
pnpm test --run

# 构建所有图表包与站点
pnpm build:site

# 一次运行测试和全部构建
pnpm check

# 启动站点（无需预先构建图表包）
pnpm dev:site

# 构建站点及其依赖
pnpm build:site
```

`pnpm test` 运行各子项目的 Vitest 测试并在本地交互终端中监听变化，`pnpm test --run` 单次运行后退出。各项目的测试目录、Node.js 要求和覆盖率命令见下方[测试规范](#测试)。

修改图表、示例或交互时，请检查受影响的页面；修改构建或包入口时，还应检查对应包的构建产物。官网图表使用本地构建的 Vue 封装预览，通过示例代码标签打开相应框架的编辑页，或在 `/tchart/demos` 按类别查找示例。新增示例的目录结构和官网展示方式见 [站点文档](site/README.md#图表示例)。本地开发时可以在 `/tchart/demos/legacy` 访问历史示例。需要发布历史示例时，按[站点文档](site/README.md#历史示例)开启。

### 命令命名

在子项目中，`dev` 启动开发服务，`build` 生成项目的主要产物，额外的构建使用 `build:<目标>`。`typecheck` 只检查类型，`build:types` 生成类型声明。

## 测试

单元测试放在对应源码旁的 `__tests__/`，使用 `<源码文件名>.test.ts` 命名并保留源码大小写。React、Vue 等跨组件生命周期测试放在各子项目的 `tests/integration/`。站点导航测试放在 `site/src/tvision-site-components/config/__tests__/`。共享数据保留在所属包的 `tests/fixtures/`，共享辅助代码放在 `tests/support/`。

### 运行测试

在仓库根目录使用 Node.js 22.12+ 和 pnpm。

| 命令 | 用途 |
| --- | --- |
| `pnpm test` | 运行全部测试，本地交互终端中监听文件变化 |
| `pnpm test --run` | 单次运行全部测试并退出 |
| `pnpm test --project @tvision-charts-react` | 只运行指定子项目，可替换为 `@tvision-charts`、`@tvision-charts-vue-next` 或 `@tvision-site` |
| `pnpm test:typecheck` | 检查测试、配置和导入源码的类型 |
| `pnpm lint` | 一次检查各包源码和各子项目测试代码 |
| `pnpm lint:fix` | 自动修复源码与测试中可修复的 lint 问题 |
| `pnpm test:lint` | 仅检查测试代码，按需使用 |
| `pnpm test:coverage` | 运行全部用例并在根目录 `coverage/` 生成覆盖率报告 |

CI 通过 `pnpm lint` 统一检查各包源码和全部测试代码，并运行测试类型检查，用 Istanbul 统计 `packages/tvision-charts/src/**/*.ts` 的覆盖率，排除 `__tests__/`，核心包声明构建也排除测试目录。在本地运行 `pnpm test:coverage` 后，可在终端或 `coverage/index.html` 查看结果。Vitest 禁止提交带 `.only` 的用例。

### 编写用例

- 显式从 `vitest` 导入测试 API。默认使用 Node，需要 DOM 或依赖在加载时访问浏览器全局对象时，在文件首行添加 `// @vitest-environment jsdom`。
- 用「场景 + 预期行为」命名。优先断言公开输出、事件和生命周期。多个输入共享同一行为时用 `it.each`，浮点断言显式指定精度。
- 每个用例独立创建自己的状态和 DOM 容器，在钩子中卸载组件、销毁实例并恢复 spy。按需用 `vi.useFakeTimers()` 推进计时，在清理阶段调用 `vi.useRealTimers()`。
- Canvas mock 只实现当前测试需要的 API。需要验证像素、字体度量、DPR 或真实浏览器布局时，使用 Vitest Browser Mode 与 Playwright。
- 修复 bug 时，补一条能够复现问题的用例。异步操作应等待可观察的结果，例如 Vue 的 `nextTick()` 或可控计时器。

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

## 版本管理

维护者先修改根目录 `package.json` 的 `version`，再运行 `pnpm version:async`，核对目标版本并输入 `y` 同步。使用 `-y` 可跳过交互确认。同步后运行 `pnpm version:check` 校验根版本和所有子包版本。仅在依赖声明有变更时更新锁文件。完整发布流程见 [发版与更新日志指南](PUBLISH.md)。

选择版本号前应核对 npm 上各包的已发布版本。完成版本更新后，运行 `pnpm build` 并检查产物。逐包发布时，先确认 `tvision-charts` 的目标版本已可从目标 npm registry 查询，再依次发布 React、Vue 和通用组件包。

## 开发规范

- **类型优先**：新增代码使用 TypeScript，避免 `any` 与类型断言绕过检查。
- **类型检查**：改动后先通过类型检查，再验证渲染效果。
- **示例可复现**：站点示例应可独立打开，不依赖未提交的本地文件。
- **样式隔离**：示例页面的样式只作用于示例区域，避免影响全局。

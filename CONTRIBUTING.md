---
title: 如何贡献
---

# TVision Charts 贡献指南

欢迎参与 TVision Charts。你可以反馈问题、改进文档和示例、提出建议，也可以提交代码。

## 反馈问题

提交问题前，建议先搜索已有反馈，确认是否已有讨论或解决方案。请尽量说明使用的包和版本、运行环境、复现步骤、预期结果与实际结果；涉及图表问题时，提供最小可复现示例会有助于定位。

文档错误、兼容性问题和功能建议也欢迎反馈。如果准备处理已有问题，可以先留言说明，方便与其他贡献者协调。

## 进行开发

请使用 Node.js 22.x（最低 22.12.0）和 pnpm 10.34.9 进行开发。可通过 `node --version` 和 `pnpm --version` 检查当前版本。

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

启动站点后，打开 `/tchart/demos` 按类别浏览图表示例，点击示例名称进入编辑器。示例源码位于 `site/src/demos/<分类>/<示例名>/`，原生、Vue 3 和 React 入口共用同目录的 `options.ts`。新增示例和在官网展示的方法见[图表示例说明](https://github.com/Tencent/tvision/blob/develop/site/README.md#%E5%9B%BE%E8%A1%A8%E7%A4%BA%E4%BE%8B)。

- `pnpm build:site` 构建正式站点，只包含官网文档引用的示例。
- `SITE_MODE=preview pnpm build:site` 构建预览站点，同时包含独立调试示例。
- 本地开发可打开 `/tchart/demos/legacy` 浏览历史示例。需要把历史示例打包到站点时，使用 `SITE_INCLUDE_LEGACY=1 pnpm build:site`。详见[历史示例说明](https://github.com/Tencent/tvision/blob/develop/site/README.md#%E5%8E%86%E5%8F%B2%E7%A4%BA%E4%BE%8B)。

## 目录结构

```text
.
├── packages
│   ├── tvision-charts          // tvision-charts 图表核心
│   ├── tvision-charts-react    // React 封装
│   ├── tvision-charts-vue-next // Vue 封装
│   └── tvision-charts-component// 图表组件相关代码
├── site                        // 站点、文档与图表示例
│   ├── src/demos               // 图表示例源码
│   ├── src/pages/tchart        // 图表页面、示例目录和设计文档
│   ├── docs                    // 文档内容（Markdown）
│   ├── legacy                  // 历史示例及其资源
│   ├── public                  // 静态资源（含示例与设计图）
│   └── plugin-tdoc             // 文档渲染插件
├── CONTRIBUTING.md             // 贡献指南与测试规范
├── common                      // 公共构建配置
└── scripts                     // 版本发布等脚本
```

## 本地开发与验证

根据修改范围运行相应的检查：

```bash
# 构建各图表包产物
pnpm build

# 构建站点
pnpm build:site

# 运行所有已配置的测试
pnpm test --run

# 运行测试并构建站点
pnpm check

# 启动站点（无需预先构建图表包）
pnpm dev:site
```

单次运行、按子项目运行和覆盖率命令见下方[测试](#测试)。

修改图表、示例或交互时，请检查受影响的页面。修改构建或包入口时，还应检查对应包的构建产物。

### 命令命名

在子项目中，`dev` 启动开发服务，`build` 生成项目的主要产物，额外的构建使用 `build:<目标>`。`typecheck` 只检查类型，`build:types` 生成类型声明。

## 测试

各子项目的测试统一放在与 `src/` 同级的 `_tests_/` 下。

- 单元测试沿用 `src/` 下的目录结构，使用 `<源码文件名>.test.ts` 命名并保留源码大小写。例如，`src/utils/drawUtil.ts` 对应 `_tests_/utils/drawUtil.test.ts`。
- 测试中使用 Vitest 项目名作为导入别名，指向对应子项目的根目录。例如，React 和 Vue 封装分别从 `@tvision-charts-react/src/component` 和 `@tvision-charts-vue-next/src/component` 导入。
- 构建产物和框架封装生命周期等集成测试放在 `_tests_/integration/`。
- 共享数据放在 `_tests_/fixtures/`，共享辅助代码放在 `_tests_/support/`。

### 运行测试

| 命令 | 用途 |
| --- | --- |
| `pnpm test --run` | 单次运行全部测试并退出。日常开发用 `pnpm test`，在本地交互终端中会监听文件变化 |
| `pnpm test --project @tvision-charts-react` | 只运行指定子项目，可替换为 `@tvision-charts`、`@tvision-charts-vue-next` 或 `@tvision-site` |
| `pnpm test:typecheck` | 检查测试、配置和导入源码的类型 |
| `pnpm test:lint` | 仅检查测试代码，按需使用 |
| `pnpm test:coverage` | 运行全部用例并在根目录 `coverage/` 生成覆盖率报告 |

### 编写用例

- 从 `vitest` 导入测试 API。默认使用 Node，依赖浏览器 DOM 的用例在首行添加 `// @vitest-environment jsdom`。
- 优先断言公开行为。修复 bug 时补充回归用例，异步测试等待可观察的结果。
- 每个用例独立准备和清理状态，按需恢复组件、spy 和计时器。涉及 Canvas 像素或真实布局时，使用真实浏览器验证。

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

向 `develop` 提交 Pull Request 时，请填写 [PR 模板](https://github.com/Tencent/tvision/blob/develop/.github/PULL_REQUEST_TEMPLATE.md)，关联相关 Issue，并说明需求和解决方案。涉及 UI 或交互变化时，按模板附截图或 GIF。提交后关注评审意见和检查结果，与维护者一起完成修改。

## 文档与更新日志

站点「如何贡献」页面与仓库根目录使用同一份贡献指南；需要更新时，请修改根目录的 `CONTRIBUTING.md`。

涉及用户可见的行为变化时，请在 PR 模板的「更新日志」里按受影响的包填写条目，每条一行，格式为 `type(scope): message`。无需发布日志的改动可勾选「本条 PR 不需要纳入 Changelog」。

## 版本管理

维护者修改根目录 `package.json` 的 `version` 后，可从本仓库的 `release/*` 分支向 `develop` 发起 PR，由 Bot 自动同步四个发布包的版本。也可在本地运行 `pnpm version:async`，核对目标版本并输入 `y` 同步。使用 `-y` 可跳过交互确认。同步后运行 `pnpm version:check` 校验根版本和四个发布包版本。仅在依赖声明有变更时更新锁文件。

版本发布由 release PR 合并后的 GitHub Actions 完成。完整流程见[发版与更新日志指南](https://github.com/Tencent/tvision/blob/develop/PUBLISH.md)。

## 开发规范

- **类型优先**：新增代码使用 TypeScript，避免 `any` 与类型断言绕过检查。
- **类型检查**：改动后先通过类型检查，再验证渲染效果。
- **示例可复现**：站点示例应可独立打开，不依赖未提交的本地文件。
- **样式隔离**：示例页面的样式只作用于示例区域，避免影响全局。

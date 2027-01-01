---
title: 如何贡献
---

# TVision Charts 贡献指南

欢迎参与 TVision Charts。你可以反馈问题、改进文档和示例、提出建议，也可以提交代码。

## 反馈问题

提交问题前，建议先搜索已有反馈，确认是否已有讨论或解决方案。请尽量说明使用的包和版本、运行环境、复现步骤、预期结果与实际结果；涉及图表问题时，提供最小可复现示例会有助于定位。

文档错误、兼容性问题和功能建议也欢迎反馈。如果准备处理已有问题，可以先留言说明，方便与其他贡献者协调。

## 进行开发

使用仓库指定的 pnpm 10.34.9。开发站点时，Node.js 版本需满足 `site/package.json` 中的 `^22.22.3 || ^24.15.0 || >=26.0.0`。可通过 `node --version` 和 `pnpm --version` 检查当前版本。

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
│   └── tvision-charts-component // 旧版 React 兼容组件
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

在子项目中，`dev` 启动开发服务，`build` 生成项目的主要产物，额外的构建使用 `build:<目标>`。提供 `typecheck` 的子项目可单独检查类型。核心包、React 和 Vue 3 封装包在 `build` 时生成类型声明。

## AI 辅助开发（可选）

项目使用 OpenSpec 记录开发约定和图表行为。开发和 Code Review 共用[规格索引](https://github.com/Tencent/tvision/blob/develop/openspec/README.md)。使用 AI 工具时，可从仓库根目录的 `AGENTS.md` 开始阅读。

使用 `pnpm ai:md --check` 检查 AI 阅读入口、角色、项目 Skill 和现行规格的格式，使用 `pnpm ai:md --write` 格式化这些文件。OpenSpec 官方生成的 Skill 保留上游格式。

## 测试

图表包与站点的测试统一放在与 `src/` 同级的 `_tests_/` 下。

- 单元测试沿用 `src/` 下的目录结构，使用 `<源码文件名>.test.ts` 命名并保留源码大小写。例如，`src/utils/drawUtil.ts` 对应 `_tests_/utils/drawUtil.test.ts`。
- 测试中使用 Vitest 项目名作为导入别名，指向对应子项目的根目录。例如，React 和 Vue 封装分别从 `@tvision-charts-react/src/component` 和 `@tvision-charts-vue-next/src/component` 导入。
- 构建产物和框架封装生命周期等集成测试放在 `_tests_/integration/`。
- 共享数据放在 `_tests_/fixtures/`，共享辅助代码放在 `_tests_/support/`。

默认测试包含规格引用检查。即使 OpenSpec 严格校验通过，归档时仍需对照增量和主规格，确认行为变化已同步且无关场景得到保留。

### 运行测试

| 命令 | 用途 |
| --- | --- |
| `pnpm test --run` | 单次运行全部测试并退出。日常开发用 `pnpm test`，在本地交互终端中会监听文件变化 |
| `pnpm test --project @tvision-charts-react` | 只运行指定子项目，可替换为 `@tvision-charts`、`@tvision-charts-vue-next` 或 `@tvision-site` |
| `pnpm test --run --project @tvision-specs` | 单独检查本地链接、标题锚点、Skill 元数据和 OpenSpec 归档指引配置 |
| `openspec validate --all --strict` | 严格校验现行规格和进行中的变更 |
| `pnpm lint` | 检查 AI 文档格式和代码规范 |
| `pnpm test:typecheck` | 检查测试、配置和导入源码的类型 |
| `pnpm test:lint` | 仅检查测试代码，按需使用 |
| `pnpm test:coverage` | 运行全部用例并在根目录 `coverage/` 生成覆盖率报告 |

### PR 覆盖率报告

CI 并行运行目标分支对应提交和 PR 合并预览的用例，由 [Test Report Action](https://github.com/RSS1102/test-report-action/pull/3) 汇总结果。在 Actions 运行摘要中查看四项覆盖率，展开图表和通用组件表可查看行覆盖率。下载 `coverage-report` 并解压，打开 `index.html` 可查看源码明细。同仓库 PR 会更新一条报告评论，Fork 和 Dependabot PR 可在 Actions 中查看。

统计范围为 `packages/tvision-charts/src`。组件按 `widget/` 和 `component/` 下的一级目录分组，用合计命中行数除以合计可执行行数。组件进度条表示当前行覆盖率，达到 90% 显示绿色，70% 至不足 90% 显示黄色，低于 70% 显示红色。变化以百分点（pp）表示，缺少可比数据时显示 `—`。

### 图表性能与压测

安装 Chrome 后可按需选择命令。

| 命令 | 运行范围 |
| --- | --- |
| `pnpm test:perf` | 常规性能测试 |
| `pnpm test:stress` | 专项压测，兼容原命令 `pnpm test:perf --stress` |
| `pnpm test:benchmark` | 常规性能测试和默认压测 |
| `pnpm test:all` | 先运行 Vitest 覆盖率测试，通过后运行两套浏览器测试 |

通过 `PERF_CHROME_PATH` 可指定浏览器路径。默认通过 Git 获取 `origin/develop`，用 tar 临时解出图表源码，与本地源码同机对比。离线时可用 `--base <目标版本的仓库目录>` 指定基线，或用 `--current-only` 只测当前源码。单独运行性能或压测时可用 `--scenario` 选择场景，例如 `pnpm test:perf --scenario line-10000`。

PR 通过 `pnpm test:benchmark --base benchmark-base` 在同一台机器上分别构建目标提交和合并预览的图表源码，每个版本只构建一次。两套测试共用 Chrome 进程，每套测试的每个版本使用独立浏览器上下文。每套测试完成后立即写入对应的 JSON 报告，运行结束后清理临时构建目录。Actions 摘要分别记录构建、Chrome 启动和各套测试耗时。Vitest 覆盖率任务继续独立运行。

Chrome 视口为 960 × 540，设备像素比为 1，关闭动画。18 个常规场景各预热 2 次、采样 7 次。29 个默认专项压测场景各预热 1 次、采样 3 次。两套场景分别覆盖 `src/widget` 下的 18 个组件。新增组件时请同时注册两类场景，用 `node --test scripts/performance/_tests_/*.test.mjs` 检查。

| 组件 | 专项压测输入 |
| --- | --- |
| Line | 高频锯齿未采样 5 万点首绘、缩放、全量更新和尺寸变化，开启采样 10 万点首绘与缩放，另测 50 条线 × 1,000 点和 10 条线 × 10,000 点 |
| Bar、HBar | 10 系列 × 1,000 类目，1,000 行 × 10 个值 |
| Pie、Funnel、Radar | 500 个扇区，200 层漏斗，50 组 × 50 维 |
| Scatter、HeatMap | 5 万散点，4 万个值分入 200 × 200 个桶 |
| Gauge、LiquidFill | 每种图表各 6 个实例，首绘后连续更新 5 轮 |
| Sankey、Topo | 500 节点与 800 条边，1 万节点网格 |
| Treemap、Flame、SwimLane | 各 1 万个叶节点或事件 |
| Wordcloud、WordcloudShape | 1,000 个词，500 个词加圆形遮罩 |
| Map | 400 个区域，每个区域 128 个顶点，并执行缩放 |

高频锯齿折线默认未采样场景为 5 万点，开启采样及业务趋势、尖峰单系列场景保持 10 万点。以下 10 万点未采样锯齿和百万点场景仅手动执行，可单独指定其中一个场景。

```sh
pnpm test:stress --scenario line-100000-unsampled --scenario line-100000-update --scenario line-100000-resize
pnpm test:perf --stress --scenario line-1000000-sampled --scenario line-1000000-unsampled
```

保留原来的高频锯齿折线（单系列 `line-50000-*`、`line-100000-*`）和多系列负载。另加 6 组可重复的模拟业务数据，输入与系统时间无关。

| 模型 | 特征 | 场景 |
| --- | --- | --- |
| `line-trend-*` | 缓慢趋势叠加小幅波动 | 10 万点开关采样的首绘和缩放、未采样 Resize、50 条线 × 1,000 点 |
| `line-spike-*` | 趋势上叠加短时尖峰 | 10 万点未采样全量更新、10 条线 × 10,000 点 |

折线全量更新用 `setOption` 替换当前场景的全部数据，记录重绘耗时 `updateMs`。调整尺寸时，画布宽度从 960 px 缩到 480 px 再恢复到 960 px，每次采样取两次重绘中较慢的一次作为 `resizeMs`。

多实例场景以最后一个实例完成绘制为准。`drawMs` 是首轮各实例绘制耗时之和，`updateMs` 先取每次采样中最慢一轮的更新耗时，再取各次采样的中位数。

常规测试在同一实例上依次执行首绘、更新、Resize 和适用的缩放。Topo 清空并重新添加移动过的节点和连线，校验数量与位置。其他组件通过 `setOption` 更新数据并回读对应字段。Resize 执行 960 → 480 → 960 px，分别取两次操作的最大耗时与最大绘制次数。Line、Bar、HeatMap 校验坐标范围变化，Map 校验视口，Topo 校验缩放比例。其他组件的缩放列显示 `—`。

常规场景分别记录 `firstDrawCount`、`updateDrawCount`、`resizeDrawCount` 和 `interactionDrawCount`。首绘耗时截至第一帧有效绘制，其他操作耗时截至观测窗口内最后一次数据层或网络层绘制完成。计数包含处理中间坐标事件时触发的重绘。Actions 摘要按组件显示耗时中位数（毫秒）和次数中位数。

专项压测的 `drawCount` 统计主要操作触发的数据层或网络层重绘次数。含缩放、更新或 Resize 的场景只统计该操作，其他场景统计初始绘制。首帧耗时仍截止到首次有效绘制，计数持续到待处理的坐标轴和坐标变换事件清空。Resize 取两个方向的最大次数，多实例更新取各轮各实例的最大次数，最终报告样本中位数。

PR 评论展开明细可查看次数。Actions 的 Draw counts 摘要列出常规测试中次数增加的操作及专项压测中位数大于 1 的场景，次数增加时发出独立警告。多次绘制提示需要排查，不能单凭次数判断组件有缺陷。Action 的变色规则统一使用耗时阈值，判断次数变化请看摘要中的实际数值。

报告比较首次有效绘制、Canvas 绘制和适用场景的缩放、更新与尺寸变化重绘耗时中位数。采集器和报告共用结果文件中的阈值。每个场景先测基线 A，再测当前版本 B。任一耗时指标变化超过 15% 且超过 5 ms 时，只对该场景按 B、A 顺序各复测一次，复用构建产物，每次使用新页面。每轮独立判断，连续两轮显著变慢标红，连续两轮显著改善标绿，两轮结论不同标黄（Unstable）。若两个版本的浏览器构建产物文件名和字节完全一致，显著耗时变化统一标黄，仍保留复测和超时信息。表格展示首轮中位数及变化率，两侧 JSON 场景下的 `retry` 保存复测样本和中位数。其余可比变化标为中性，默认折叠。摘要优先展示失败、回退和波动，每个场景最多一行。单次测量超时上限为 30 秒。压测通过表示场景完成且没有确认回退。性能结果仅作评审参考，采集任务不可用时仍发布覆盖率。原始样本和复测记录可在 Actions 的 `render-benchmarks-<运行次数>` 附件中下载，本地结果写入 `benchmark-results/`。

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

发版时，维护者只需修改根目录 `package.json` 的 `version`，从本仓库的 `release/*` 分支向 `develop` 发起 PR。机器人会自动同步四个发布包的版本。详见[发版与更新日志指南](https://github.com/Tencent/tvision/blob/develop/PUBLISH.md)。

## 开发规范

- **类型优先**：新增代码使用 TypeScript，避免 `any` 与类型断言绕过检查。
- **类型检查**：改动后先通过类型检查，再验证渲染效果。
- **示例可复现**：站点示例应可独立打开，不依赖未提交的本地文件。
- **样式隔离**：示例页面的样式只作用于示例区域，避免影响全局。

# AGENTS.md

给 AI coding agent 的项目运行手册。面向人类读者的介绍见 `README.md`，完整的贡献与测试规范见 `CONTRIBUTING.md`；两者与本文冲突时，以 `CONTRIBUTING.md` 为准。

Claude Code 通过根目录的 `CLAUDE.md` 读取同一份内容。

## 项目概览

TVision Charts 是基于 Canvas 的图表库，使用 pnpm 工作区管理四个发布包和一个站点：

| 路径 | 包名 | 职责 |
|---|---|---|
| `packages/tvision-charts` | `tvision-charts` | 图表核心，可脱离框架独立使用 |
| `packages/tvision-charts-react` | `tvision-charts-react` | React 封装 |
| `packages/tvision-charts-vue-next` | `tvision-charts-vue-next` | Vue 3 封装 |
| `packages/tvision-charts-component` | `tvision-charts-component` | 旧版 React 独立图表组件（待废弃） |
| `site` | — | 官网、文档、图表示例和历史示例 |

这是公开的开源仓库：不要在代码、文档或配置中写入内网地址、内部系统名称、令牌或其他凭证。

## 常用命令

```bash
pnpm install --frozen-lockfile          # 安装依赖
pnpm test --run                         # 单次运行全部测试
pnpm test:typecheck                     # 检查测试、配置和导入源码的类型
pnpm lint                               # ESLint
pnpm dev:site                           # 启动站点（默认端口 10000，无需预先构建图表包）
```

完整的命令清单、版本要求和 CI 检查见 `docs/project-spec/project-quality.md`。

## 目录结构

除上表的包以外，其余目录如下：

- `site/src/demos`：图表示例，原生、React、Vue 共用 `options.ts`；`site/docs`：文档内容；`site/legacy`：历史示例。
- `docs/project-spec`：给 agent 的项目规格（见「项目上下文」）。
- `openspec`：现行规格（`specs/`）与进行中的变更方案（`changes/`）。
- `common`：公共构建配置；`scripts`：版本发布脚本。

各子项目的源码在 `src/`，测试在同级的 `_tests_/`，命名约定见 `docs/project-spec/project-code-style.md`。

## 执行准则

- 关键假设不明确、存在多种合理解释或范围无法判断时，先向用户澄清，不要静默选择。
- 只做与当前需求直接相关的最小改动。不要顺手重构、清理既有问题、调整无关格式或增加未被要求的能力。
- 移除本次改动产生的无用 import、变量和函数；与本次改动无关的既有问题只报告，不修改。
- 动手前明确可验证的完成判据，按「质量门」验证并满足判据后再声明完成。
- 新增代码使用 TypeScript，避免用 `any` 或类型断言绕过检查。
- 新增图表配置项时，优先与 ECharts 的对应配置保持一致，并保持已有用法兼容。
- 单个图表独有的功能（tooltip、点击事件等）放在 `packages/tvision-charts/src/widget/<图表名>/`，不写进公共代码。以上两条的细则见 `docs/project-spec/project-code-style.md`。
- 不要直接修改 `pnpm-lock.yaml`；确需调整依赖时，通过包管理器更新并同时提交锁文件。
- 不要提交密钥、`.env` 文件或凭证，也不要在输出中复述它们。

## 分支与提交

- 不要在默认分支 `develop` 上直接开发。每次改动从 `develop` 切出新分支，前缀取 `feature/`、`fix/`、`docs/`、`refactor/` 或 `chore/`。
- 提交信息遵循 Conventional Commits，并通过 commitlint 检查。常用类型有 `feat`、`fix`、`docs`、`style`、`refactor`、`test` 和 `chore`，描述使用中文，一个逻辑变更对应一个提交。写入提交信息时使用 `commit-message` skill。
- 不要使用 `--no-verify` 等方式跳过提交前检查。
- Pull Request 提交到 `develop`，按 `.github/PULL_REQUEST_TEMPLATE.md` 填写。涉及用户可见的行为变化时，在模板的「更新日志」里按受影响的包填写条目。
- 用户没有明确要求时，不要执行提交、推送、发版或合并操作。

## 质量门

声明完成前，按 `docs/project-spec/project-quality.md` 的「验证矩阵」执行与改动类型对应的检查。无法对应到矩阵时，至少运行 `pnpm test --run` 和 `pnpm lint`。

- 修复缺陷时补充回归用例；测试从 `vitest` 导入 API，依赖浏览器 DOM 的用例在首行添加 `// @vitest-environment jsdom`。
- 涉及 Canvas 像素或真实布局的效果，单元测试无法验证，需要在浏览器中确认。

## 变更工作流

任何需求先判断规模，再选择路径。判断结果和理由要在动手前写出来，用户可以覆盖判断结果。输入 `/start <需求描述>` 可以显式启动工作流；Codex 中写作 `$start`。启动入口只负责开始执行，规则以本节为准。

### 规模判断

| 维度 | S（0 分） | M（1 分） |
|---|---|---|
| 预估涉及文件数 | ≤ 3 | > 3 |
| 涉及的包或模块数 | 1 | ≥ 2 |
| 公开配置项、类型或接口是否变化 | 无 | 有 |
| 数据结构是否变化 | 无 | 有 |

模块按 `packages/` 下的包以及核心包内的 `widget/`、`coordinate/`、`option/`、`theme/`、`event/` 等目录划分。总分 ≤ 1 为 S，否则为 M。

### 路径 S：直接实现

扫描现有实现，做最小修改，按「质量门」验证。含逻辑变更的改动完成后派发 `quality-gate-keeper` 复核；仅错别字、纯文档、纯格式的改动可以不派发，但仍要执行适用的检查。

### 路径 M：OpenSpec

较大改动用 OpenSpec 管理方案。`openspec/` 目录随仓库提交，其中 `specs/` 保存现行规格，`changes/` 保存进行中的变更，`changes/archive/` 保存已完成的变更。

1. 如果当前在 `develop`，先切出新分支。分支名由「分支与提交」中的前缀加变更名组成，变更名与 OpenSpec 的变更目录同名，使用小写字母和连字符。
2. 需求意图或影响范围不清楚时，先派发 `requirement-analyzer` 收集证据，或者用 `openspec-explore` 梳理思路。
3. 用 `openspec-propose` 生成 `openspec/changes/<变更名>/`，包括 `proposal.md`、`specs/`、`design.md` 和 `tasks.md`。这一步只写方案，不修改业务代码。
4. 向用户汇报方案摘要，等待确认。用户确认之前不修改代码。需要调整方案时使用 `openspec-update-change`。
5. 确认后使用 `openspec-apply-change`，按 `tasks.md` 逐项实施，可以派发 `implementer`。
6. 按「质量门」验证，并派发 `quality-gate-keeper` 复核。
7. 完成后使用 `openspec-archive-change` 归档。归档时，本次变更中的规格更新会合并进 `openspec/specs/`。

补充约定：

- 实现以 `openspec/specs/` 中的现行规格为依据。发现规格与代码不一致时，先用 `openspec-sync-specs` 更新规格，再继续实现。
- `openspec-verify-change` 只在用户明确要求时运行；`apply` 和 `archive` 之后不要自动运行它。
- OpenSpec 的各个步骤可以单独调用，不必每次都经过 `/start`。
- 在 Claude Code、CodeBuddy 和 Cursor 中，这些步骤以 `/openspec-propose` 的形式调用；在 Codex 中以 `$openspec-propose` 的形式调用。
- 找不到 OpenSpec 的 skill 时，提示用户安装 2.x 版本的 `openspec` 命令行工具、在仓库根目录运行 `openspec update`，然后重启工具。确实无法使用时，手工创建 `openspec/changes/<变更名>/` 并按同样的四个文件维护方案，流程要求不因此降低。

## 子 Agent 调度

本项目提供四个子 Agent，定义见下方「AI 配置目录」：

| Agent | 职责 | 何时派发 |
|---|---|---|
| `requirement-analyzer` | 只读。分析需求、影响范围、风险和验收点 | 需求或影响范围不明确时，为 `openspec-explore` 或 `openspec-propose` 提供依据 |
| `implementer` | 子 Agent 中唯一可以写入项目的角色 | 范围明确的实现工作，或执行用户已确认的 OpenSpec 变更 |
| `quality-gate-keeper` | 只读。核验质量门、项目约束和已确认的变更方案，并做独立的代码审查 | 实现完成之后、声明完成之前 |
| `debug-investigator` | 只读。收集证据，给出根因结论和最小修复建议 | 报错、异常行为或测试失败的根因未知时 |

- 「只读」的角色在 Claude Code 中通过 `disallowedTools` 禁用了写入类工具，其他工具中靠指令约束；它们仍可以运行测试、类型检查等命令。
- 主 Agent 自己实现的改动同样要经过 `quality-gate-keeper` 复核，实现者不能自己给自己做审查结论。
- 质量复核不通过且原因明确时，交回实现方修改；原因不明时先派发 `debug-investigator`。
- 主 Agent 不要和 `implementer` 同时写文件。路径 M 中，主 Agent 在方案阶段只写入 `openspec/`；实施代码时，要么交给 `implementer`，要么等方案确认后自己实施。
- 当前工具不支持派发子 Agent 时，由主 Agent 按该 Agent 的定义自行执行同样的检查，并在交付说明中写明是自行复核。

## 表达规范

- 有日常词汇可用时，不用行业黑话和套话；不使用自造缩写。
- 代码标识符、命令和路径保持原文，引用位置时给出仓库内的相对路径和函数或符号名。
- 没有被要求对比时，直接陈述结论，不使用「不是……而是……」的句式。
- 最终答复只保留结论、改动、验证结果和未解决事项，不保留中间修改过程。
- 交付说明中如实报告失败或跳过的检查，不把未经执行的验证写成已通过。

## 项目上下文

下表中的文件记录从代码和目录里不容易直接看出来的信息。按触发条件读取，不要在会话开始时全部加载。

| 触发条件 | 读取文件 |
|---|---|
| 需求涉及项目定位、兼容性口径或术语 | `docs/project-spec/project-background.md` |
| 新增图表类型、跨模块改动，或修改配置合并流程 | `docs/project-spec/project-code-architecture.md` |
| 编写或评审代码时，周边代码不足以判断惯例；新增或修改图表配置项、tooltip、点击事件 | `docs/project-spec/project-code-style.md` |
| 实现过程中、声明完成前 | `docs/project-spec/project-quality.md` |
| 命中已知问题的模块、命令或现象 | `docs/project-spec/project-pitfalls.md` |
| 根因未知的排障 | `docs/project-spec/project-debug.md` |
| 涉及 Pull Request、发版或分支规则，或修改 AI 配置目录 | `docs/project-spec/project-collaboration.md` |

实施过程中确认的、可长期复用的事实（易错点、惯例、排障入口），先作为建议提交给用户，用户同意后再写入对应的规格文件。

## AI 配置目录

本仓库同时支持 Claude Code、CodeBuddy、Cursor 和 Codex。各工具读取的位置如下：

| 内容 | Claude Code | CodeBuddy | Cursor | Codex |
|---|---|---|---|---|
| 项目手册 | `AGENTS.md`、`CLAUDE.md` | `AGENTS.md` | `AGENTS.md` | `AGENTS.md` |
| skill | `.claude/skills/`（生成） | `.codebuddy/skills/`（生成） | `.agents/skills/`（源文件） | `.agents/skills/`（源文件） |
| 子 Agent | `.claude/agents/`（源文件） | `.codebuddy/agents/`（生成） | `.cursor/agents/`（生成） | `.codex/agents/`（生成，TOML） |

标记为「生成」的内容已被 `.gitignore` 忽略，不提交；`pnpm install` 时由 `scripts/ai/sync-agents.mjs` 自动生成，源文件改动后运行 `pnpm ai:sync` 重新生成。

提供的 skill，全部在 `.agents/skills/` 中保存唯一一份：

- `commit-message`：规范提交信息。
- `code-review-skill`：代码审查指南。
- `start`：变更工作流的启动入口。
- `openspec`、`openspec-*`：OpenSpec 的工作流 skill，由 OpenSpec 生成。

修改这些目录前，先读 `docs/project-spec/project-collaboration.md` 的「AI 配置的维护」。要点：只手工修改 `.agents/skills/` 和 `.claude/agents/`，其余文件由 `pnpm ai:sync` 生成，不要手工编辑。

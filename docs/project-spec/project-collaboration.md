# 项目协作约定

> 记录 Pull Request、发版、分支方面的约定，以及 AI 配置目录的维护方式。
> 涉及 Pull Request、发版或分支规则，或修改 AI 配置目录时读取。完整的说明见 `CONTRIBUTING.md` 和 `PUBLISH.md`。

## 分支、提交与 Pull Request

分支前缀、提交信息和 Pull Request 的基本规则见 `AGENTS.md` 的「分支与提交」，完整说明见 `CONTRIBUTING.md`。这里只补充上面没有写到的内容：

- 通过 Fork 协作时，从 Fork 创建同名分支，提交前同步上游 `develop` 的最新代码。
- 提交时自动运行 lint-staged，检查暂存的文件。
- 图表显示或交互有变化时，在 Pull Request 中附截图或 GIF，并关联相关 Issue。
- 更新日志的条目格式为 `type(scope): message`，每条一行。核心包 `tvision-charts` 的日志会自动同步到三个封装包，只需要写一次。仅内部实现、测试或文档的调整，勾选「本条 PR 不需要纳入 Changelog」。

## 变更方案

较大改动的方案用 OpenSpec 管理，流程见 `AGENTS.md` 的「变更工作流」。

- `openspec/` 目录随仓库提交：`specs/` 保存现行规格，`changes/` 保存进行中的变更，`changes/archive/` 保存已完成的变更。
- 变更目录名使用小写字母和连字符，并与分支名中的变更名保持一致，例如分支 `feature/bar-windowing` 对应 `openspec/changes/bar-windowing/`。
- 方案需要用户确认后才能实施代码。方案、规格和任务清单的变更，与代码放在同一个 Pull Request 中。
- 修改 `openspec/` 下的文件后运行 `openspec validate --all`。

## AI 配置的维护

涉及 `AGENTS.md` 的「AI 配置目录」中的文件。

| 内容 | 谁来修改 | 其他工具怎么得到 |
|---|---|---|
| `commit-message`、`code-review-skill`、`start` | 手工修改 `.agents/skills/` 下的唯一一份 | `pnpm ai:sync` 把整个 skill 目录复制到 `.claude/skills/` 和 `.codebuddy/skills/`，这两个目录已被 `.gitignore` 忽略，不提交 |
| `openspec`、`openspec-*` | 不手工修改 | 在仓库根目录运行 `openspec update` |
| 子 Agent | 手工修改 `.claude/agents/*.md` | `pnpm ai:sync` 生成 `.codebuddy/agents/`、`.cursor/agents/` 和 `.codex/agents/*.toml`，这些目录已被 `.gitignore` 忽略，不提交 |

- 克隆仓库后运行 `pnpm install`，`prepare` 步骤会自动执行 `pnpm ai:sync`。之后修改了 `.claude/agents/` 或 `.agents/skills/` 下的文件，或者拉取到他人对它们的改动，包括运行 `openspec update` 之后，需要手动再运行一次 `pnpm ai:sync`；`pnpm ai:check` 只检查、不写入。
- 同步 skill 时，脚本先删除目标目录中的同名 skill 再整目录复制；`.claude/skills/` 下与源 skill 不同名的内容不会被删除，但因为整个目录被忽略，也不会被提交。
- 各工具的差异由 `scripts/ai/sync-agents.mjs` 统一处理：CodeBuddy 的子 Agent 与源文件相同；Cursor 版去掉 `disallowedTools`，`requirement-analyzer` 另加 `readonly: true`；Codex 版是只含 `name`、`description` 和 `developer_instructions` 的 TOML。
- `.gitignore` 忽略整个 `.codebuddy`、`.cursor`、`.codex`。以后确需提交这些目录下的团队配置（例如 `.cursor/rules/`）时，在 `.gitignore` 中用 `!` 规则加例外，并同步更新本节。
- 三个只读角色（`requirement-analyzer`、`quality-gate-keeper`、`debug-investigator`）在 Claude Code 中通过 `disallowedTools` 禁用了写入类工具，但仍可以运行命令。其他工具中的「只读」由指令约束。
- `openspec-*` 提交到仓库，这样不安装 OpenSpec 也能使用这些 skill。当前由 OpenSpec 2.4.2 生成。升级 OpenSpec 后先运行 `openspec update --dry-run` 查看差异，再运行 `openspec update` 并提交结果。项目差异写在 `openspec/config.yaml`，不要改生成的 skill。
- 仓库里不使用符号链接，Windows 克隆后直接可用。

## 发版

发版由维护者通过 GitHub Actions 完成，agent 不执行发版操作：

1. 维护者从 `develop` 创建 `release/x.y.z` 分支，只修改根目录 `package.json` 的 `version`，并向 `develop` 提交 Pull Request。
2. 机器人把版本同步到四个发布包，并在 Pull Request 中生成发布日志评论。
3. 维护者确认日志并合并后，自动构建并发布到 npm。

## 评审

- 仓库根目录的 `.github/CODEOWNERS` 定义了代码的评审负责人。
- Pull Request 提交后有自动检查（lint、类型检查、测试、构建），检查结果和评审意见都需要处理。

## 维护约定

- 只记录已经确认、在多次变更中都有效的约定。
- 约定与 `CONTRIBUTING.md` 不一致时，以 `CONTRIBUTING.md` 为准，并更新本文件。

---
name: commit-message
description: >-
  按本仓库的 Conventional Commits 约定生成 git 提交信息。当用户要求提交代码、commit、
  生成 commit message、写提交信息时使用。覆盖场景包括："帮我提交"、"commit"、
  "生成提交信息"、"写 commit message"、"提交代码"。
user-invocable: true
argument-hint: "[commit message 或留空自动生成]"
---

# Commit Message 规范 Skill

本 Skill 规范 tvision 仓库的 git 提交信息。仓库通过 commitlint（`@commitlint/config-conventional`）检查提交信息；分支与 Pull Request 的约定见 `CONTRIBUTING.md`。

---

## 一、Commit Title 格式

```
<type>(<scope>): <中文简要描述>
```

> **语言要求：** 描述部分和正文使用中文。type 和 scope 保持英文。

### Type（必填）

| type | 含义 |
|------|------|
| `feat` | 新功能 |
| `fix` | 缺陷修复 |
| `docs` | 仅文档变更 |
| `refactor` | 重构（不改功能也不修缺陷） |
| `perf` | 性能优化 |
| `test` | 补充或修改测试 |
| `chore` | 构建、CI、依赖、发版等杂务 |
| `style` | 格式调整（空格、缩进、分号等，不影响逻辑） |

### Scope（可选）

scope 使用小写英文字母和连字符。只在改动能明确归属到某个范围时填写：

| 情况 | scope 取值 | 示例 |
|---|---|---|
| 只改核心包 `packages/tvision-charts` | `core`，或具体图表名 | `fix(core): 合并配置时归一系列类型`、`feat(bar): 增加柱状图配置` |
| 只改 React 封装 | `react` | `fix(react): 修复组件卸载后的报错` |
| 只改 Vue 3 封装 | `vue-next` | `feat(vue-next): 支持动态主题` |
| 只改旧版组件包 | `component` | `chore(component): 升级依赖` |
| 只改站点、文档或示例 | `site` | `docs(site): 补充仪表盘示例` |
| 只改 CI 配置 | `ci` | `chore(ci): 调整构建流程` |
| 跨多个包，或无法归属到单一范围 | 不写 scope | `docs: 更新贡献指南`、`refactor: 统一测试目录` |

### 示例

```
feat(line): 折线面积渐变对齐旧版效果
fix(core): 修复 CommonJS 入口返回 undefined 的问题
test(core): 补充绘制器注册后归一系列类型的用例
docs: 整理各包 README
```

---

## 二、Commit Body（复杂改动时填写）

改动较复杂时，正文说明做了什么、为什么这样做。格式：

```
<type>(<scope>): <简要描述>

<概要：一两句话说明本次改动>

背景：
<为什么要做这个修改>

方案：
<关键实现思路>
```

### 示例

```
fix(core): 合并配置时归一系列类型

合并配置时把 series.type 归一为绘制器的注册名，主题和预设中按类型登记的配置可以正常命中。

背景：
SDK 下发的配置中类型名大小写不统一（如 hBar），按类型精确匹配时找不到绘制器。
```

一个逻辑变更对应一个提交。互不相关的修改分开提交。

---

## 三、提交前检查（必须执行）

执行 `git commit` 之前，先按 `docs/project-spec/project-quality.md` 的验证矩阵完成本次改动对应的检查。

- 检查不通过时先修复问题，再重新检查。
- 不使用 `--no-verify` 等方式跳过提交前检查。
- 提交时不要带上与本次变更无关的文件；提交前用 `git status` 确认暂存范围。
- 不要在提交信息中添加 `Co-Authored-By` 等自动生成的标记，也不要写入密钥或内部系统地址。

---

## 四、工作流程

用户要求提交代码时，按以下步骤执行：

1. **确认分支：** 用 `git branch --show-current` 查看当前分支。当前在默认分支 `develop` 上时，按项目规则先从 `develop` 切出新分支再提交；只有用户明确要求直接在 `develop` 上提交时才例外。
2. **分析变更：** 运行 `git status` 和 `git diff --staged --stat` 查看变更范围；有未暂存的改动时，列出并询问是否一并提交。
3. **执行检查：** 按第三节完成提交前检查。
4. **生成提交信息：** 按第一、二节的格式生成标题和正文。
5. **请用户确认：** 把生成的提交信息展示给用户。用户本次请求中已经明确给出提交信息时，可以直接使用。
6. **执行提交：** 得到确认后执行 `git commit`。用户没有要求推送时，不执行 `git push`。

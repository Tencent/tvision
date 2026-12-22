# TVision Charts 发版与更新日志指南

本仓库的版本发布与更新日志由 [tdesign-changelog-action](https://github.com/TDesignOteam/tdesign-changelog-action) 配合一组 GitHub Actions 自动完成，维护者只需要准备版本号、发起 release PR 并确认日志内容。

## 流程总览

```text
普通 PR 填写更新日志
        │  review 通过 / /changelog 指令确认后，机器人把日志暂存到 .changelog/
        ▼
维护者切 release/x.y.z 分支、升版本，创建 release PR
        │  机器人汇总各包日志，评论发布日志草稿
        │  维护者确认后，机器人把日志写入各包 CHANGELOG.md 并提交到 release 分支
        ▼
release PR 合并到 develop
        │  auto-release：构建并逐包发布 npm，创建 GitHub Release 与 tag
        ▼
GitHub Release 创建成功
        │  auto-publish：把 develop 合并到 main，更新官网
        ▼
发布完成
```

涉及的工作流：

| Workflow | 触发时机 | 作用 |
| --- | --- | --- |
| `auto-changelog` | PR 打开、review 提交、PR 评论变化 | release PR 打开时生成发布日志评论；review 通过时暂存 PR 编号 |
| `auto-changelog-callback` | `auto-changelog` 成功结束后 | 在可信上下文中提交普通 PR 的暂存日志 |
| `auto-release` | `release/` 分支的 PR 合并 | 构建并发布 npm 包，创建 GitHub Release 与 `${name}@${version}` tag |
| `auto-publish` | GitHub Release 创建 | 把 develop 合并到 main，同步官网 |

## 更新日志的日常维护

### 在 PR 中填写日志

PR 模板的 `### 📝 更新日志` 区块按包分段，每条日志一行，格式为 `type(scope): message`：

```md
#### tvision-charts

- feat(bar): 新增柱状图堆叠配置
- fix(line): 修复折线图数据为空时的报错

#### tvision-charts-component

- fix(chart): 修复容器尺寸变化后未重绘
```

规则：

- 包名区分大小写，需与 `package.json` 中的 `name` 完全一致。
- `type` 支持小写的 `feat`、`fix`、`docs`/`doc`、`perf`/`refactor`、`breaking`/`break`，其他类型归入 Others。
- `message` 从用户视角描述变化，发布时 scope 会转为 PascalCase 组件名。

### 日志同步（sync-packages）

本仓库的三个日志工作流配置了：

```yaml
sync-packages: tvision-charts:tvision-charts-vue-next,tvision-charts-react,tvision-charts-component
```

格式为 `源包:目标包1,目标包2`，含义是：核心包 `tvision-charts` 确认过的日志，会同步写入三个封装包的暂存文件。因此改动图表核心时，只需要写在 `#### tvision-charts` 分段下，确认后机器人会写入：

- `packages/tvision-charts/.changelog/pr-<PR 号>.md`：只有核心包自己的条目；
- `packages/tvision-charts-vue-next/.changelog/pr-<PR 号>.md`：封装包自己的条目在前，同步的条目在后；
- `packages/tvision-charts-react/.changelog/pr-<PR 号>.md`：同上；
- `packages/tvision-charts-component/.changelog/pr-<PR 号>.md`：同上。

即使 PR 描述里没有写 `#### tvision-charts-react` 等分段，三个封装包也会拿到同步条目。同步后的日志会体现在各封装包的 `CHANGELOG.md` 和发布日志评论中，所以核心能力的变更对四个包的用户都可见。

同步规则：

- 目标包已有的完全相同条目不会重复追加。
- 只做单层同步、不传递：配置 `a:b` 与 `b:c` 时，`a` 的日志不会进入 `c`。
- 通过 `/changelog` 或 review 确认时，以最新 PR 描述为准；通过编辑评论确认时，以修改后的评论内容为准，同步内容随之更新。

### 确认日志

PR 打开后机器人会生成一条待确认评论，满足以下任一条件即确认并把日志提交到 PR 分支的 `.changelog/pr-<PR 号>.md`：

1. 白名单维护者提交状态为 `approved` 的 review（走 `auto-changelog-callback`）。
2. 白名单维护者在 PR 下评论 `/changelog`。
3. 编辑待确认评论，删除第一行提示，使其以 `### 📝 更新日志` 开头。

PR 已合并才发现漏了日志时，用 `/changelog` 指令，机器人会从目标分支创建补日志 PR。

### 跳过日志

以下情况不会写入暂存日志，已有的暂存文件会被删除：

- PR 作者为 Bot。
- PR 带 `skip-changelog` 标签。
- PR 分支以 `release/` 开头（release PR 自身不收集日志）。
- PR 描述勾选「本条 PR 不需要纳入 Changelog」。

## 发版步骤（维护者）

### 1. 确定版本号

对照 npm 上四个包的已发布版本，按语义化版本决定目标版本。所有包版本以根目录 `package.json` 的 `version` 为准。

### 2. 从 develop 切出 release 分支

```bash
git checkout develop
git pull
git checkout -b release/3.3.29
```

### 3. 升级版本并同步依赖范围

修改根目录 `package.json` 的 `version` 后，可以直接创建 release PR，由 Bot 提交版本变更。若要在本地同步，运行：

```bash
pnpm version:async
```

命令会验证所有版本的 SemVer 格式，并在目标版本低于现有子包版本时报错。确认预览中的 `包名@目标版本` 后，输入 `y` 同步。也可运行 `pnpm version:async -y` 跳过交互确认。

版本同步和校验仅覆盖 `tvision-charts`、`tvision-charts-vue-next`、`tvision-charts-react` 和 `tvision-charts-component`。新增包默认不参与版本同步。脚本保留 `workspace:` 依赖声明，将现有的普通 `tvision-charts` 依赖范围同步为 `^<新版本>`。同步后运行 `pnpm version:check`，它会先检查四个发布包是否与根版本完全一致，再验证版本格式。

PR 变更根目录或上述四个包的 `package.json` 时，GitHub Actions 会独立运行 `Check package versions`，校验提交中的根版本和四个发布包版本。

### 4. 检查锁文件并本地验证

如果依赖声明有变更，先运行 `pnpm install` 更新锁文件。仅同步包版本且依赖声明保持不变时，可以直接使用现有锁文件。

```bash
pnpm install --frozen-lockfile
pnpm check          # 运行测试并构建站点。检查各包产物需单独执行 pnpm build
```

### 5. 提交并创建 release PR

提交版本变更及本次产生的锁文件变更，从本仓库（不要用 fork 分支）向 develop 发起 PR，分支名以 `release/` 开头。合并前确认四个发布包的 `package.json` 均已更新。

### 6. 确认发布日志

PR 打开后机器人会评论一条以 `# 🎉 发布` 开头的发布日志草稿。检查各包日志是否完整、分组是否正确，然后编辑该评论并删除第一行提示。确认后机器人会：

- 删除各包的 `.changelog/*.md` 暂存文件；
- 把内容写入各包的 `CHANGELOG.md`；
- 提交并推送到 release 分支。

### 7. 评审并合并

正常评审通过后合并 release PR。

## 自动发布

release PR 合并后：

1. **auto-release** 安装依赖并 `pnpm build`，随后逐包执行 `pnpm publish --filter <包名> --tag <tag>`（OIDC 鉴权，无需本地发布）。稳定版使用 `latest`，预发布版本取首个标识符作为 dist-tag（如 `alpha`、`beta`、`rc`）。
2. 发布完成后，为 `latest` 且日志非空的版本创建 GitHub Release，tag 与标题形如 `tvision-charts@3.3.29`。
3. **auto-publish** 监听到 Release 创建后，把 develop 合并到 main 并推送，官网随之更新。

预发布版本不会创建 GitHub Release，下一版稳定版会汇总其后的完整日志。

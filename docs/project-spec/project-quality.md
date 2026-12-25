# 项目质量门与运行命令

> 记录与 CI 一致的开发、构建、测试和验证入口，以及什么改动必须验证什么。
> 每次实现完成前读取。

## 基础约定

- **包管理器：** pnpm 10.34.9，以根目录 `package.json` 的 `packageManager` 字段为准。本机 pnpm 版本低于 10 时的替代命令见 `project-pitfalls.md`。
- **运行时：** 运行测试和构建包时，Node.js 需满足根目录 `package.json` 的 `engines` 要求（`>=18.12.0`）。启动站点开发服务器需要 `^22.22.3 || ^24.15.0 || >=26.0.0`，推荐直接使用 `.node-version` 指定的版本。
- **本地前置条件：** 在仓库根目录执行 `pnpm install --frozen-lockfile`。使用 OpenSpec 的校验和更新功能需要 2.x 版本的 `openspec` 命令行工具（通过 npm 安装时要求 Node.js 22.20.0 以上）。没有安装该工具时，日常开发和测试不受影响。
- **禁止绕过：** 不使用 `--no-verify` 跳过提交前检查；不手动修改 `pnpm-lock.yaml`；不手动修改构建产物；不手工修改 `.agents/skills/` 下由 OpenSpec 生成的 `openspec-*` skill。

## 常用命令

```bash
pnpm test --run                         # 单次运行全部测试
pnpm test --project @tvision-charts     # 只运行一个子项目的测试
pnpm test:typecheck                     # 检查测试、配置和导入源码的类型
pnpm lint                               # ESLint，覆盖 packages 的 src、_tests_ 和 site 的 _tests_
pnpm test:lint                          # 只检查测试代码
pnpm test:coverage                      # 运行全部用例并在 coverage/ 生成覆盖率报告
pnpm dev:site                           # 启动站点开发服务器，默认端口 10000
pnpm build:site                         # 构建正式站点
pnpm --filter tvision-charts build      # 构建核心包
pnpm build                              # 构建全部图表包
pnpm check                              # 运行全部测试并构建站点
pnpm ai:sync                            # 生成各 AI 工具目录下的子 Agent 文件和 skill 副本
pnpm ai:check                           # 只检查生成结果是否与源文件一致
```

子项目名可取 `@tvision-charts`、`@tvision-charts-react`、`@tvision-charts-vue-next` 和 `@tvision-site`。

## CI 执行的检查

Pull Request 的检查见 `.github/workflows/package-checks.yml`：

1. `pnpm lint`
2. `pnpm test:typecheck`，以及带覆盖率的 `pnpm test:coverage`
3. 先构建 `tvision-charts`，再用它的产物构建其余三个封装包
封装包的构建依赖核心包的构建产物，所以本地验证封装包的构建前要先构建核心包，或直接运行 `pnpm build`。

## 验证矩阵

| 改动类型 | 必须执行 | 成功判据 |
|---|---|---|
| `packages/*/src` 下的逻辑改动 | 受影响子项目的测试、`pnpm test:typecheck`、`pnpm lint` | 测试通过，类型和 lint 无新增报错 |
| 修改包入口、构建配置或依赖 | 对应包的 `build`；封装包还需运行其集成测试 | 构建成功，`_tests_/integration/` 下的用例通过 |
| 修改公开配置项、类型或默认值 | 补充或更新单元测试 | 新旧两种行为都有用例覆盖 |
| 站点或示例改动 | `pnpm build:site`，在浏览器中打开受影响页面 | 构建成功，渲染符合预期 |
| 历史示例改动 | 构建核心包后在浏览器中打开页面 | 页面能加载 `dist/umd/index.js` 并正常渲染 |
| 仅文档或 agent 配置 | 检查链接有效，先运行 `pnpm ai:sync`，再运行 `pnpm ai:check` | 无失效链接，`pnpm ai:check` 输出「AI 配置检查通过」 |
| 新增或修改 `openspec/` 下的变更方案或规格 | `openspec validate --all` | 校验通过 |

## 完成前检查

- 相关测试通过，类型检查和 lint 没有新增报错。
- 修改图表显示效果后，已在浏览器中确认渲染结果。依赖 Canvas 像素或真实布局的效果无法通过单元测试验证。
- `git diff` 中没有调试代码、意外生成的文件或凭证。
- 修改对外类型或配置项时，已同步更新配置项文档或示例。

## 维护约定

CI 的检查项、运行时版本或质量命令变化时，更新本文件；`AGENTS.md` 的「质量门」和「常用命令」只引用本文件，需要时同步其中的常用命令。

# TVision 测试规范

## 目录与命名

单测跟随所属模块，放在源码旁边的 `__tests__/` 中。跨组件流程和框架封装的挂载、更新、卸载测试集中在所属子项目的 `tests/integration/`，由该子项目的 Vitest 项目运行。

| 类型 | 示例 |
| --- | --- |
| 图表单测 | `packages/tvision-charts/src/widget/chartLine/__tests__/chartLine.test.ts` |
| 通用组件单测 | `packages/tvision-charts/src/component/tooltip/__tests__/TooltipControl.test.ts` |
| 站点模块单测 | `site/src/tvision-site-components/config/__tests__/navigation.test.ts` |
| 跨图表集成测试 | `packages/tvision-charts/tests/integration/chartLifecycle.test.ts` |
| 框架封装生命周期 | `packages/tvision-charts-react/tests/integration/chartWrapper.test.ts`，Vue 封装使用同样的目录结构 |

单测文件名使用 `<源码文件名>.test.ts`，保留源码文件名的大小写。跨组件测试按流程命名，例如 `chartLifecycle.test.ts`。跨文件共享的静态数据和辅助代码放在所属项目的 `tests/fixtures/` 与 `tests/support/`。单个用例文件独用的辅助逻辑保留在该文件内。

## 运行测试

在仓库根目录使用 Node.js 22.12+ 和 pnpm。

| 命令 | 用途 |
| --- | --- |
| `pnpm test` | 一次性运行全部测试项目 |
| `pnpm test --project tvision-charts-react` | 只运行指定子项目，可替换为 `tvision-charts`、`tvision-charts-vue-next` 或 `tvision-site` |
| `pnpm test:watch` | 开发时监听文件变化 |
| `pnpm test:typecheck` | 检查测试、配置和导入源码的类型 |
| `pnpm test:lint` | 检查各子项目的测试代码 |
| `pnpm test:coverage` | 运行全部用例并在根目录 `coverage/` 生成覆盖率报告 |

CI 运行测试 lint、类型检查，并用 Istanbul 统计 `packages/tvision-charts/src/**/*.ts` 的覆盖率，排除 `__tests__/`。核心包的声明构建也排除 `__tests__/`。在本地运行 `pnpm test:coverage` 后，可在终端或 `coverage/index.html` 查看结果。Vitest 禁止提交带 `.only` 的用例。

## 编写用例

- 显式从 `vitest` 导入测试 API。默认使用 Node，需要 DOM 或依赖在加载时访问浏览器全局对象时，在文件首行添加 `// @vitest-environment jsdom`。
- 顶层 `describe` 写组件或模块名。组件测试按需用配置（`options`）、事件（`events`）、公开方法（`instanceFunctions`）和综合场景（`scenarios`）组织，按具体行为细分标线、缩放和悬停等场景。测试用「场景 + 预期行为」命名。优先断言公开输出、事件和生命周期。多个输入共享同一行为时用 `it.each`，浮点断言显式指定精度。
- 每个用例独立创建自己的状态和 DOM 容器，在钩子中卸载组件、销毁实例并恢复 spy。按需用 `vi.useFakeTimers()` 推进计时，在清理阶段调用 `vi.useRealTimers()`。
- 框架封装的 mock 契约测试需检查构造类型、实际容器、ready/updated 回调实例，并分别验证 options 与 theme 更新。真实 Chart 集成测试保留真实选项解析和系列管线，只替换 Canvas、字体与容器尺寸，覆盖数据更新、主题切换和卸载清理。类型切换的已知缺陷以 `test.fails` 单独复现。
- 绘图 mock 应检查调用参数和实际状态值；每个 `expect` 都必须调用 matcher，避免只有 `expect(value)` 的空断言。
- Canvas mock 只实现当前测试需要的 API。需要验证像素、字体度量、DPR 或真实浏览器布局时，使用 Vitest Browser Mode 与 Playwright。
- 修复 bug 时，补一条能够复现问题的用例。异步操作应等待可观察的结果，例如 Vue 的 `nextTick()` 或可控计时器。

## 组件覆盖率和缺陷

- 每个图表模块（`widget/<图表>/`）的行覆盖率目标为超过 90%。通用组件（`component/<组件>/`）继续以 95% 为目标。通过 Istanbul HTML 查看各文件的行覆盖率和分支覆盖率。先补数据边界、状态变化和绘制契约。一次完整图表初始化可验证的场景合并在同一个用例中，局部布局和逻辑优先直接测试对应模块。
- 共享夹具只保留断言需要的数据。地图边界夹具保存历史 GeoJSON 的四个极值点，适用于投影和外接矩形测试。
- 已确认的运行时缺陷按标识建立独立 `describe`，准备、绘制和结果读取放在 `beforeEach`，并配一个普通测试验证正常行为；`test.fails` 只执行目标断言。Vitest 会将钩子异常也算作预期失败，因此不可只移动准备步骤而省略普通测试。普通测试检查目标只产生断言差异；已知崩溃则明确检查异常类型和消息，避免其他错误被吞掉。修复后去掉 `.fails`，将目标断言改为普通测试，并更新[已知缺陷清单](known-component-defects.md)。
- 接口约定未明确的场景记入[待确认行为](pending-component-behaviors.md)，测试中用 `test.todo` 保留入口；不得仅为了 CI 通过就标成已确认缺陷。

## 基础迁移与断言修复

已同步 PR34 的测试隔离修复：OptionManager 每个用例创建新实例，清空配置后的读取用例保留 `destroy()` 准备步骤，主题和默认色显式初始化；测试 tsconfig 继承根配置的 `rootDir`。

PR35 已将 `expectContext` 的 Canvas 属性比较改为 `.toBe(expected)`，将 `removeEventListenerWrapper` 空对象场景的恒真断言改为对真实调用的 `.not.toThrow()`。前者验证实际属性值，后者执行被测函数并检查异常。

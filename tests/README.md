# TVision 测试规范

单元测试放在对应源码旁的 `__tests__/`，使用 `<源码文件名>.test.ts` 命名并保留源码大小写。React、Vue 等跨组件生命周期测试放在各子项目的 `tests/integration/`。站点导航测试放在 `site/src/tvision-site-components/config/__tests__/`。共享数据保留在所属包的 `tests/fixtures/`，共享辅助代码放在 `tests/support/`。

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

CI 运行测试 lint、类型检查，并用 Istanbul 统计 `packages/tvision-charts/src/**/*.ts` 的覆盖率，排除 `__tests__/`，核心包声明构建也排除测试目录。在本地运行 `pnpm test:coverage` 后，可在终端或 `coverage/index.html` 查看结果。Vitest 禁止提交带 `.only` 的用例。

## 编写用例

- 显式从 `vitest` 导入测试 API。默认使用 Node，需要 DOM 或依赖在加载时访问浏览器全局对象时，在文件首行添加 `// @vitest-environment jsdom`。
- 用「场景 + 预期行为」命名。优先断言公开输出、事件和生命周期。多个输入共享同一行为时用 `it.each`，浮点断言显式指定精度。
- 每个用例独立创建自己的状态和 DOM 容器，在钩子中卸载组件、销毁实例并恢复 spy。按需用 `vi.useFakeTimers()` 推进计时，在清理阶段调用 `vi.useRealTimers()`。
- Canvas mock 只实现当前测试需要的 API。需要验证像素、字体度量、DPR 或真实浏览器布局时，使用 Vitest Browser Mode 与 Playwright。
- 修复 bug 时，补一条能够复现问题的用例。异步操作应等待可观察的结果，例如 Vue 的 `nextTick()` 或可控计时器。

## 迁移范围与后续断言修复

本次迁移保留 develop 的测试目标和用例名称，并调整 Vitest 所需的夹具、清理及少量断言。OptionManager 每个用例使用新实例；清空配置后的读取用例保留 `destroy()` 准备步骤，主题与默认色用例显式初始化配置，不依赖其他用例执行。

历史绘制测试的 `expectContext` 属性分支缺少 matcher，以及 `removeEventListenerWrapper` 空对象场景的恒真断言，继续由 [PR #35](https://github.com/Tencent/tvision/pull/35) 处理。本 PR 不修改这些断言；用例执行通过不代表这些历史断言已经有效。

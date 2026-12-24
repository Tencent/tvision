# 项目 Debug 指引

> 记录根因未知时可以使用的排查入口：如何复现、观察和运行诊断。
> 根因未知的排障，或派发 `debug-investigator` 前按需读取。已经确认的问题及解决办法见 `project-pitfalls.md`。

## 排查入口

| 目标 | 入口 | 前置条件 | 结果 |
|---|---|---|---|
| 运行单个测试文件 | `pnpm exec vitest run <测试文件路径>` | 已安装依赖 | 看到该文件中每个用例的结果 |
| 只运行一个子项目的测试 | `pnpm test --project @tvision-charts` | 已安装依赖 | 排除其他子项目的干扰 |
| 检查类型错误 | `pnpm test:typecheck` | 已安装依赖 | 得到测试和源码的类型错误列表 |
| 查看渲染结果 | `pnpm dev:site` 后打开 `/tchart/demos` | Node.js 22 及以上 | 在浏览器中查看示例并打开控制台 |
| 查看历史示例 | `pnpm dev:site` 后打开 `/legacy/native/demo/index.html` | 先运行 `pnpm --filter tvision-charts build` | 在浏览器中查看历史示例页面 |

## 单元测试的局限

- 默认的测试环境是 Node。jsdom 不实现 Canvas 的绘制，无法通过单元测试验证像素级的渲染结果。
- 需要确认显示效果时，在站点中新增或修改一个示例并在浏览器里查看。
- 现有测试中对 Canvas 上下文的模拟写法可参考 `packages/tvision-charts/_tests_/widget/chartSankey/ChartSankeyComponent.test.ts`。

## 排查步骤建议

1. 先确定现象能否稳定复现，并找到最小的配置。
2. 用 `pnpm exec vitest run <路径>` 运行与现象相关的测试，确认现有用例是否通过。
3. 依次检查三处：合并后的配置（`chart.optionManager.getOption()`）、创建的绘制器（`chart.dataContainer.getPipelines()`）、浏览器控制台的报错。
4. 绘制器没有创建时，检查 series 的 `type` 是否与绘制器的注册名一致；显示与预期不符时，检查合并后的配置值。

## 注意事项

- 以上命令都是只读的检查或本地的开发服务器，不会影响外部环境。
- 排查过程中不要把猜测写成结论。证据不足以确认根因时，列出已检查的内容、已排除的可能和待确认项。
- 截图或日志中如包含内部系统的地址、令牌或业务数据，不要写入仓库文件。

## 维护约定

- 只在排查入口发生变化时更新本文件。已经确认根因的问题转移到 `project-pitfalls.md`。

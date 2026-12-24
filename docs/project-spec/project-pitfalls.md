# 项目已知问题

> 记录代码中不显眼、已经证实，并且会导致返工、误判或长时间排查的问题。
> 命中相关模块、命令或现象时读取。

## 收录标准

满足以下任一条件才新增条目：

- 同类问题至少出现过两次；
- 已经证实会导致错误结果、兼容性问题或长时间排查；
- 从代码和测试中不容易直接看出正确做法。

## 站点开发服务器在 Node.js 20 下无法启动

- **触发范围：** `pnpm dev:site`
- **现象：** 启动时加载 `site/vite.config.mjs` 报错，提示 `node:fs` 没有名为 `globSync` 的导出。
- **根因：** 站点依赖用到了 Node.js 22 才提供的 `fs.globSync`，而根目录 `engines` 只要求 `>=18.12.0`，运行测试和构建包不会暴露这个问题。
- **正确做法：** 切换到 `.node-version` 指定的 Node.js 22（或更高的受支持版本）后再启动站点。
- **证据：** `site/package.json` 的 `engines` 字段
- **确认日期：** 2026-12-23
- **状态：** active

## 历史示例需要先构建核心包

- **触发范围：** `site/legacy/static/native/demo/` 下的页面
- **现象：** 页面空白，控制台提示 `dist/umd/index.js` 加载失败（404）。
- **根因：** 历史示例通过相对路径引用 `dist/umd/index.js`，站点开发服务器把这个路径映射到 `packages/tvision-charts/dist/umd/index.js`。官网示例直接使用源码，所以平时启动站点不需要构建产物，这一点容易被忽略。
- **正确做法：** 打开历史示例前先运行 `pnpm --filter tvision-charts build`。
- **证据：** `site/plugin-legacy-demos.mjs`
- **确认日期：** 2026-12-23
- **状态：** active

## `pnpm test --run` 在 pnpm 10 以下版本报错

- **触发范围：** `pnpm test --run`，以及 `pnpm check`
- **现象：** 命令报错 `ERROR Unknown option: 'run'`，测试没有运行。
- **根因：** 仓库指定的是 pnpm 10.34.9（`packageManager` 字段）。低于 10 的 pnpm 会把 `--run` 当作自己的选项解析并拒绝。
- **正确做法：** 切换到仓库指定的 pnpm 版本；或者直接运行 `pnpm exec vitest run`，它不依赖 pnpm 的版本。
- **证据：** 根目录 `package.json` 的 `packageManager` 字段
- **确认日期：** 2026-12-24
- **状态：** active

## 不同图表登记 tooltip 或点击处理时使用了相同的 key

- **触发范围：** `packages/tvision-charts/src/widget/chartTopo/NetworkManager.ts`、`widget/chartSankey/ChartSankeyComponent.ts`，以及新增图表时的 `registerHandler` 调用
- **现象：** 同一页面同时使用桑基图和拓扑图时，两者的 tooltip 处理类登记在同一个 key `'topoNode'` 下，后登记的会覆盖先登记的。
- **根因：** `TooltipControl.registerHandler` 和 `ClickEventControl.registerHandler` 把处理类存进模块级的共享字典，同名 key 直接覆盖。
- **正确做法：** 新增图表时使用唯一的 key（通常是图表类型名），并先搜索 `registerHandler(` 确认没有重名。已有的重名只报告，不顺手修改。
- **证据：** `TooltipControl.ts` 的 `registerHandler`，以及上述两处调用
- **确认日期：** 2026-12-24
- **状态：** active

## 主题公共 series 中的配置不生效

- **触发范围：** `packages/tvision-charts/src/theme/presets/`，以及 `option/optionManager.ts` 的 `mergeOption`
- **现象：** 在主题的公共 `series` 里为某个图表类型设置的配置（例如仪表盘的背景色）没有生效。
- **根因：** 合并 series 时，图表类型的默认配置（`defaultSerie`）优先级高于主题的公共 `series`，同名字段会被默认配置覆盖。
- **正确做法：** 把按图表类型区分的配置写到主题的 `chartSeries` 下。
- **证据：** `mergeOption` 中合并 series 处的优先级注释
- **确认日期：** 2026-12-23
- **状态：** active

## `getOption()` 返回的 series 类型与用户传入的不同

- **触发范围：** `packages/tvision-charts/src/option/optionManager.ts` 中的 `mergeOption`
- **现象：** 用户配置里写的是 `type: 'hBar'`，从 `getOption()` 读到的却是 `'HBar'`；用户写 `LINE` 时读到 `'line'`。
- **根因：** 合并配置时 `normalizeChartType` 会把 series 的 `type` 归一为绘制器的注册名，以便正确查找绘制器和按类型匹配配置。
- **正确做法：** 需要用户原始写法时调用 `chart.optionManager.getRawOption()`；比较类型时使用归一后的值或 `ChartTypeEnum`。
- **证据：** Pull Request #98
- **确认日期：** 2026-12-23
- **状态：** active

## 尺寸类配置中数字与百分比字符串的含义不同

- **触发范围：** 使用 `radius`、`center`、`width` 等尺寸配置的图表，例如仪表盘
- **现象：** 同样的数值，写成数字和写成百分比字符串时显示效果差别很大；容器较小时图表可能完全不绘制。
- **根因：** 这类配置的换算规则是：数字直接作为像素使用，百分比字符串按容器尺寸换算。仪表盘在内半径的计算结果为负数时会直接跳过绘制。
- **正确做法：** 希望效果随容器大小变化时使用百分比字符串。排查显示异常时先确认配置值是数字还是字符串。
- **证据：** `packages/tvision-charts/src/widget/chartGauge/chartGauge.ts` 中的 `convert`
- **确认日期：** 2026-12-23
- **状态：** active

## 维护约定

- 问题被修复或规则失效后，把状态改为 `dead`，并在下次整理时删除。
- 只保留结论和最少量的背景；完整的排查过程写在对应的 Pull Request 或 Issue 中。

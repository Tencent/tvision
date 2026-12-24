# 项目业务背景

> 记录代码与目录无法直接推断、但会影响需求理解和验收的稳定事实。
> 需求涉及定位、兼容性口径或术语时读取。

## 项目定位

- **一句话说明：** TVision Charts 是基于 Canvas 的高性能图表库，面向大数据可视化场景。
- **核心场景：** 在原生 JavaScript 或 TypeScript 项目中使用核心包 `tvision-charts`；在 React 或 Vue 3 项目中使用对应的封装包。
- **非目标：** 不是通用的事件埋点或监控平台；`tvision-charts-component` 是待废弃的旧版 React 组件，新功能一般不加入其中。

## 术语与口径

| 术语 | 定义 | 实现或验收影响 |
|---|---|---|
| 图表类型（chart type） | 创建实例时传入的类型名，例如 `new Chart('line', dom)` | 决定图表实例的初始化方式，与单个 series 的类型不是同一个概念 |
| series 类型 | 配置中每个数据系列的 `type`，取值见 `ChartTypeEnum` | 决定使用哪个绘制器；合并配置时会忽略大小写并归一为绘制器的注册名 |
| 主题（theme） | 一套命名的配色与默认配置，例如 `cloud3`、`tvision` | `setOption` 的第二个参数指定；按图表类型区分的配置放在主题的 `chartSeries` 下 |
| 历史示例 | `site/legacy/` 下直接引用构建产物的旧版示例页面 | 不经过 ESLint 检查，依赖核心包的构建产物才能打开 |

## 关键规则

- 用户传入的配置对象不会被修改：合并配置在副本上进行，合并结果通过 `getOption()` 读取，用户的原始配置通过 `optionManager.getRawOption()` 读取。
- 合并后的 series `type` 是归一后的标准写法。例如用户写 `hBar`，`getOption().series[0].type` 返回 `HBar`。
- 用户可见的行为变化需要记录在 Pull Request 的「更新日志」中，发布时由机器人写入各包的 `CHANGELOG.md`。

## 需求与设计入口

- **使用方式与包的说明：** `README.md`，以及各包目录下的 `README.md`
- **贡献与测试规范：** `CONTRIBUTING.md`
- **配置项文档：** `site/src/pages/tchart/docs/option`
- **示例：** `site/src/demos`

## 维护约定

- 只保留跨多个需求仍然成立的事实；一次性的需求背景写在对应的 Pull Request 中。
- 术语、口径或规则变化时同步更新本文件。最近更新：2026-12-23。

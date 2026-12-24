# 项目代码架构

> 记录模块归属、依赖边界和代码中不易一眼看出的设计决定。
> 新增图表类型、跨模块改动，或修改配置合并流程前读取。

## 架构摘要

- **技术栈与运行形态：** TypeScript + Canvas 2D，pnpm 工作区 monorepo。核心包不依赖前端框架，渲染不借助 SVG 或 DOM。
- **模块口径：** 规模判断时，`packages/` 下的每个包算一个模块；核心包内部按 `widget/`（各图表类型）、`coordinate/`、`option/`、`theme/`、`event/`、`component/` 等顶层目录划分。
- **主调用链：**

```mermaid
flowchart LR
    A["new Chart(type, dom)"] --> B["ChartCore"]
    B --> C["setOption(option, theme)"]
    C --> D["OptionManager.mergeOption<br/>合并基础配置、主题和用户配置"]
    D --> E["DataContainer.initPipelines"]
    E --> F["getPipelineInstance<br/>按 series.type 查找绘制器"]
    F --> G["Pipeline 实例<br/>绘制到画布图层"]
```

## 模块地图

| 路径 / 模块 | 职责 | 可以依赖 | 关键入口 |
|---|---|---|---|
| `packages/tvision-charts/src/chart.ts` | 对外的 `Chart` 类，注册内置图表的绘制器 | `chart-core.ts` 与各 `widget/` | `Chart` |
| `packages/tvision-charts/src/chart-core.ts` | 实例生命周期、事件、图例、提示框、各图层 | `option/`、`dataContainer.ts`、各绘制器 | `ChartCore`、`setOption` |
| `packages/tvision-charts/src/option/` | 配置合并（`optionManager.ts`）与各图表类型的默认配置（`defaults.ts`） | `theme/`、`utils/` | `OptionManager.mergeOption` |
| `packages/tvision-charts/src/theme/` | 主题管理与内置主题（`presets/`） | `utils/` | `themeManager` |
| `packages/tvision-charts/src/widget/<图表名>/` | 每种图表的绘制器与图形类 | `interface/`、`render/`、`utils/` | 各 `*Component` 类的 `createChart` |
| `packages/tvision-charts/src/export/` | 对外的配置类型定义 | 无 | `options.ts`、`series/` |
| `packages/tvision-charts-react`、`packages/tvision-charts-vue-next` | 框架封装，负责组件生命周期并把配置交给核心包 | 核心包 | 各自的组件入口 |
| `site/` | 官网、文档、示例 | 各包的 `src/` | `pnpm dev:site` |

## 设计决定

### 配置合并的优先级

`OptionManager.mergeOption` 合并 series 时，同一配置项按以下顺序取值，排在前面的优先级更高：

1. 用户传入的 series 配置
2. 主题中为该图表类型单独定义的配置（`chartSeries`）
3. 该图表类型的默认配置（由各图形类通过 `defaultsManager.register` 登记的 `defaultSerie`）
4. 主题中所有图表共用的 series 配置（`series`）
5. 预设的公共 series 配置

因此，主题里按图表类型区分的配置必须写在 `chartSeries` 下。写在主题公共 `series` 里的同名字段会被 `defaultSerie` 覆盖，不会生效。

### series 类型的归一

合并配置时，`normalizeChartType` 把每个 series 的 `type` 归一为绘制器的注册名：与注册名完全一致时保持原样，否则先按内置类型忽略大小写匹配，再按已注册的绘制器名忽略大小写匹配。查找绘制器时只做精确匹配。

### 绘制器的注册方式

- 绘制器类通过 `ChartCore.use()` 登记到一个全局列表，`buildConvertors` 实例化它们，并以 `getHandleType()` 的返回值作为查找键。
- `Chart` 在构造时登记全部内置图表。外部可以通过 `ChartCore.use()` 登记自定义绘制器，其 `getHandleType()` 的返回值就是配置中可用的 series `type`。
- 登记在构造 `ChartCore` 时完成。实例创建之后再登记的绘制器不会作用于已有实例。

## 关键契约

| 契约 | 位置 | 修改时必须同时检查 |
|---|---|---|
| 对外的配置类型 | `packages/tvision-charts/src/export/options.ts`、`export/series/` | 站点的配置项文档 `site/src/pages/tchart/docs/option`、使用该类型的示例 |
| 图表类型枚举 | `packages/tvision-charts/src/utils/constant.ts` 中的 `ChartTypeEnum` | `normalizeChartType`、各处按类型判断的逻辑 |
| 主题结构 | `packages/tvision-charts/src/theme/manager.ts` 中的类型说明 | `mergeOption`、各主题预设文件 |

## 关联决策

目前没有单独的决策记录文件。需要追溯取舍时，查看对应 Pull Request 的讨论。

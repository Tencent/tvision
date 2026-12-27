# global/architecture Specification

## Purpose

划分核心包、框架封装与图表私有逻辑的边界。约束新增图表、扩展事件处理和跨包改动的职责归属，避免把框架生命周期依赖引入原生图表入口。

## 源码导航

[规格索引](../../../README.md)中的领域按能力划分。下文的源码路径相对于 `packages/tvision-charts/`，无需按规格目录新建同名源码目录。

TVision Charts 面向大数据可视化，核心包使用 TypeScript 和 Canvas 2D。React 和 Vue 3 封装处理各自的生命周期。旧版 `tvision-charts-component` 仅作存量维护。

```mermaid
flowchart LR
    A["new Chart(type, dom)"] --> B["ChartCore"]
    B --> C["setOption(option, theme)"]
    C --> D["OptionManager.mergeOption<br/>合并基础配置、主题和用户配置"]
    D --> E["DataContainer.initPipelines"]
    E --> F["getPipelineInstance<br/>按 series.type 查找绘制器"]
    F --> G["Pipeline 实例<br/>绘制到画布图层"]
```

新增图表或排查空图时查阅[绘制器注册](../../core/registry/spec.md)，调整主题默认值时查阅[主题预设](../../core/theme/spec.md)和[配置合并](../../core/option/spec.md)。

## Requirements

### Requirement: 核心包独立运行

核心包 SHALL 保持脱离 React 和 Vue 独立使用的能力。

#### Scenario: 新增封装生命周期逻辑

- **WHEN** 为 React 或 Vue 组件新增生命周期处理
- **THEN** 框架依赖留在相应封装包，原生入口仍可使用

### Requirement: 图表私有逻辑归属

单个图表独有的交互 SHALL 在该图表的绘制器或处理器中实现。共享模块只处理跨图表的通用行为。

#### Scenario: 添加图表专属提示框

- **WHEN** 仅一种图表需要定制提示框
- **THEN** 在 `src/widget/` 下对应图表的目录中处理数据与展示差异，注册与隔离见[事件规格](../../core/event/spec.md)。

#### Scenario: 跨图表共享行为

- **WHEN** 同一功能由多个图表使用
- **THEN** 沿用核心包现有的源码结构。共享界面组件放在 `src/component/`，配置、事件和渲染逻辑分别归入 `src/option/`、`src/event/`、`src/render/` 等对应模块。

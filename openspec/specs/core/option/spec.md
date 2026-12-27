# core/option Specification

## Purpose

规定系列配置的合并顺序、默认值和公开类型。为公开配置设计、主题覆盖和多系列更新提供统一依据，使默认值调整可以通过明确的输入输出对照复核。

## Requirements

### Requirement: 系列配置优先级

合并系列配置 SHALL 依次优先使用用户配置、主题 chartSeries、图表 defaultSerie、主题公共 series、预设公共配置，保留有效的显式输入。

#### Scenario: 用户显式设置

- **WHEN** 某字段允许 0 或 false 且其他来源提供默认值
- **THEN** 保留用户明确设置的值，检查更新时不会串到其他系列

#### Scenario: 主题特有配置

- **WHEN** 用户未设置且主题 chartSeries 和图表默认值均定义同一字段
- **THEN** 采用对应图表的主题配置

### Requirement: 配置设计

新增图表配置 SHALL 同步公开类型，并对照 ECharts 同语义配置评估命名、结构和取值。

#### Scenario: 存在同语义配置

- **WHEN** 设计新的系列字段
- **THEN** 优先复用已有语义，有差异时说明原因，核对公开类型、默认值、合并逻辑和消费位置

### Requirement: 输入与归一化

合并过程 SHALL 在副本上归一化已识别的系列类型，保留原始输入。

#### Scenario: 内置类型大小写

- **WHEN** 仅使用内置绘制器并传入 hBar
- **THEN** 合并结果使用 HBar，调用方输入仍为 hBar

##### 排查入口

对比 `chart.optionManager.getRawOption()` 和 `chart.optionManager.getOption()`，区分原始输入与合并结果。类型大小写的历史背景见 [PR #98](https://github.com/Tencent/tvision/pull/98)。

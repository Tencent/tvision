# core/theme Specification

## Purpose

定义主题预设的登记方式和按图表类型配置默认值的入口，帮助区分主题公共字段与特定图表的覆盖项。优先级统一见[配置合并](../option/spec.md)。

## Requirements

### Requirement: 主题预设

新增内置主题 SHALL 通过主题管理器登记，并可用主题名选择。

#### Scenario: 指定某类图表的默认样式

- **WHEN** 通过 `setOption(option, theme)` 指定主题，希望覆盖仪表盘自带的默认样式
- **THEN** 将对应字段放在主题的 `chartSeries` 下。排查公共 `series` 设置未生效时，核对图表的 `defaultSerie` 及用户输入。

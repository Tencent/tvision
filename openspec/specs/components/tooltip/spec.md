# components/tooltip Specification

## Purpose

约定公共提示框的标题格式化和自定义回调参数。以折线图验证默认标题和数值行的展示，图表特有的数据组织由对应图表负责。

## Requirements

### Requirement: 标题格式化

折线图默认提示框 SHALL 仅对标题应用 `titleFormatter`，保留数值行。

#### Scenario: 自定义标题

- **WHEN** 使用折线图默认提示框并配置了返回自定义文本的 `titleFormatter`
- **THEN** 标题显示格式化后的文本，数值行保持原有内容

#### Scenario: 自定义内容格式化

- **WHEN** 折线图未指定 `sortable` 且同时配置 `formatter` 和 `titleFormatter`
- **THEN** 公共提示框将 `titleFormatter` 透传给每个参数项，由自定义回调决定如何显示标题。处理器登记见[事件规格](../../core/event/spec.md)。

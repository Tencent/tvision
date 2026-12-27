# charts/line Specification

## Purpose

定义折线图的面积渐变在数据包含空值时如何确定渐变范围，确保首个数据点为空时仍可使用后续有效数值完成绘制。

## Requirements

### Requirement: 面积渐变的空值处理

折线面积渐变 SHALL 忽略空数据点，使用有效点计算渐变范围。

#### Scenario: 首个数据点为空

- **WHEN** 启用面积渐变且数据为 `[null, 6, 3]`
- **THEN** 可计算出有效的渐变范围，不因首个空值抛出异常

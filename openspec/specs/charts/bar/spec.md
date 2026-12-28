# charts/bar Specification

## Purpose

定义分组柱状图中百分比柱间距的换算基准和有效范围，便于在柱宽变化时验证相邻柱子的分组偏移。这里的百分比仅针对 `barGap`。

## Requirements

### Requirement: 百分比柱间距

分组柱状图 SHALL 以柱宽为基准计算百分比 `barGap`，并将比例限制在 -100% 至 100% 之间。

#### Scenario: 按柱宽计算间距

- **WHEN** 柱宽为 20 像素且系列的 `barGap` 为 `50%`
- **THEN** 用于计算分组偏移的间距为 10 像素

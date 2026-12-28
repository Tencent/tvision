# core/coordinate Specification

## Purpose

定义左侧数值轴上未旋转标签与轴线之间的间距，明确 `axisLabel.margin` 的测量边缘，便于核对布局结果。

## Requirements

### Requirement: 左侧数值轴标签间距

左侧数值轴 SHALL 按 `axisLabel.margin` 设置未旋转标签右边缘到轴线的间距。

#### Scenario: 指定标签间距

- **WHEN** 左侧 Y 数值轴位于 x = 100，设置 `axisLabel.margin` 为 12 且标签未旋转
- **THEN** 标签右边缘位于 x = 88

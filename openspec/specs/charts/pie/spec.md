# charts/pie Specification

## Purpose

约定饼图提示数据中扇区和合并子项的占比。当可见扇区的总值或合并子项的小计为零时，提示框和自定义格式化函数仍能取得有效的百分比数值。

## Requirements

### Requirement: 零值占比

饼图 SHALL 在计算占比的分母为零时向提示框提供数值 `0`。

#### Scenario: 可见扇区的总值为零

- **WHEN** 所有可见扇区的值均为零
- **THEN** 各扇区提示数据的 `percent` 均为 `0`，悬停最后一个扇区时也不补足到 100%。

#### Scenario: 合并扇区的小计为零

- **WHEN** 自动合并的扇区由多个零值数据项组成
- **THEN** 提示数据中每个合并子项的 `percent` 均为 `0`。

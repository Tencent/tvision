# core/canvas Specification

## Purpose

约束 Canvas 图层间的绘制状态和交互坐标。覆盖缩放、平移、不同像素比和连续绘制系列的场景，供画布实现与交互回归检查共用。

## Requirements

### Requirement: 绘制状态隔离

局部裁剪、透明度和变换 SHALL 只影响预期的绘制范围。

#### Scenario: 连续绘制系列

- **WHEN** 当前系列包含裁剪、空数据或提前返回分支
- **THEN** 下一个系列不继承前一系列的局部状态

### Requirement: 命中位置

可交互图形的命中区域 SHALL 与绘制位置一致。

#### Scenario: 画布缩放或平移

- **WHEN** 设备像素比、缩放比例或平移量变化
- **THEN** 相同可见目标仍能在其实际位置触发对应交互

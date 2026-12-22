# BasicLine 折线图

用折线展示指标随时间变化的趋势。将时间标签放在 `xAxis.data`，在 `dataSource` 中为每条线提供一个 `line` 系列。

[查看组件属性摘要](./index.md)

## 基础用法

```jsx
import React from 'react';
import { BasicLine } from 'tvision-charts-component';

export default function BasicLineExample() {
  const dataSource = [{ name: '访问量', type: 'line', data: [120, 200, 150, 230, 180] }];

  return (
    <BasicLine
      height={320}
      xAxis={{ data: ['周一', '周二', '周三', '周四', '周五'] }}
      dataSource={dataSource}
    />
  );
}
```

## 示例源码

- [基础折线图](../../../../site/legacy/src/component/examples/basicLine/Basic.jsx)
- [平滑折线图](../../../../site/legacy/src/component/examples/basicLine/SmoothLine.jsx)
- [基础面积图](../../../../site/legacy/src/component/examples/basicLine/AreaLine.jsx)
- [堆叠面积图](../../../../site/legacy/src/component/examples/basicLine/StackAreaLine.jsx)
- [双轴折线图](../../../../site/legacy/src/component/examples/basicLine/DualaxisLine.jsx)
- [显示数据点和柱形标记](../../../../site/legacy/src/component/examples/basicLine/ScatterBarLine.jsx)
- [显示柱形图](../../../../site/legacy/src/component/examples/basicLine/BarLine.jsx)
- [辅助线](../../../../site/legacy/src/component/examples/basicLine/AuxiliaryLine.jsx)
- [水平区域辅助线](../../../../site/legacy/src/component/examples/basicLine/AuxiliaryHLine.jsx)
- [竖直区域辅助线](../../../../site/legacy/src/component/examples/basicLine/AuxiliaryVLine.jsx)
- [告警动态阈值](../../../../site/legacy/src/component/examples/basicLine/ThresholdLine.jsx)
- [在折线上显示标签](../../../../site/legacy/src/component/examples/basicLine/LabelLine.jsx)
- [阶梯折线图](../../../../site/legacy/src/component/examples/basicLine/StepLine.jsx)
- [渐变色阶梯折线图](../../../../site/legacy/src/component/examples/basicLine/StepLineArea.jsx)
- [显示数据缩放工具栏](../../../../site/legacy/src/component/examples/basicLine/DataZoomLine.jsx)
- [带有标识线的折线图](../../../../site/legacy/src/component/examples/basicLine/MarkLine.jsx)
- [自定义单条曲线的颜色](../../../../site/legacy/src/component/examples/basicLine/CustomColorLine.jsx)
- [图例靠左显示](../../../../site/legacy/src/component/examples/basicLine/LegendLeftLine.jsx)
- [散点图](../../../../site/legacy/src/component/examples/basicLine/ScatterLine.jsx)
- [显示 Y 轴标题](../../../../site/legacy/src/component/examples/basicLine/YaxisTitleLine.jsx)
- [格式化 X 轴和 Y 轴](../../../../site/legacy/src/component/examples/basicLine/AxisFormatter.jsx)
- [绘制虚线](../../../../site/legacy/src/component/examples/basicLine/DottedLine.jsx)
- [隐藏 X 轴](../../../../site/legacy/src/component/examples/basicLine/XaxisHideLine.jsx)
- [设置 Y 轴的最大值和最小值](../../../../site/legacy/src/component/examples/basicLine/YaxisSetMaxMinLine.jsx)
- [选中某条线](../../../../site/legacy/src/component/examples/basicLine/LegendSelectedLine.jsx)
<!-- - [显示缩放栏](../../../../site/legacy/src/component/examples/basicLine/ZoombarLine.jsx) -->

## 组件属性

[Interface: BasicLineProps](./index.tsx)
